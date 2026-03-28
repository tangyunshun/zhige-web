import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// 获取创作者申请列表
export async function GET(request: NextRequest) {
  try {
    // 验证管理员权限
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    // 获取查询参数
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    // 构建查询条件
    const where: any = {};
    if (status && status !== "all") {
      where.status = status;
    }

    // 获取申请列表
    const applications = await db.creatorApplication.findMany({
      where,
      include: {
        user: {
          select: {
            username: true,
            userProfile: {
              select: {
                nickname: true,
                avatar: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // 获取所有审核人ID
    const reviewerIds = applications
      .filter((app) => app.reviewer_id)
      .map((app) => app.reviewer_id as string);

    // 查询审核人信息
    const reviewers = await db.user.findMany({
      where: {
        id: {
          in: reviewerIds,
        },
      },
      select: {
        id: true,
        username: true,
        userProfile: {
          select: {
            nickname: true,
          },
        },
      },
    });

    // 创建审核人ID到用户名的映射
    const reviewerMap = new Map(
      reviewers.map((r) => [
        r.id,
        r.userProfile?.nickname || r.username,
      ]),
    );

    // 格式化数据
    const formattedApplications = applications.map((app) => ({
      id: app.id,
      userId: app.user_id,
      username: app.user.username,
      nickname: app.user.userProfile?.nickname || app.user.username,
      avatar: app.user.userProfile?.avatar,
      realName: app.realName,
      id_number: app.id_number,
      industry: app.industry,
      expertise: app.expertise,
      experience: app.experience,
      sample_work: app.sample_work,
      motivation: app.motivation,
      status: app.status,
      reviewedBy: app.reviewer_id,
      reviewerName: app.reviewer_id ? reviewerMap.get(app.reviewer_id) || app.reviewer_id : null,
      reviewNote: app.reviewNote,
      reviewedAt: app.reviewedAt,
      createdAt: app.createdAt,
    }));

    return NextResponse.json({
      success: true,
      data: formattedApplications,
    });
  } catch (error) {
    console.error("获取创作者申请列表失败:", error);
    return NextResponse.json(
      { success: false, message: "获取申请列表失败" },
      { status: 500 },
    );
  }
}

// 审核创作者申请
export async function POST(request: NextRequest) {
  try {
    // 验证管理员权限
    const admin = await getAuthUser();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (admin.role !== "admin" && admin.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    // 获取请求数据
    const { applicationId, action, reviewNote } = await request.json();

    if (!applicationId || !action) {
      return NextResponse.json(
        { success: false, message: "参数不完整" },
        { status: 400 },
      );
    }

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json(
        { success: false, message: "无效的操作" },
        { status: 400 },
      );
    }

    // 查找申请
    const application = await db.creatorApplication.findUnique({
      where: { id: applicationId },
      include: {
        user: {
          select: {
            username: true,
            userProfile: {
              select: {
                nickname: true,
              },
            },
          },
        },
      },
    });

    if (!application) {
      return NextResponse.json(
        { success: false, message: "申请不存在" },
        { status: 404 },
      );
    }

    if (application.status !== "pending") {
      return NextResponse.json(
        { success: false, message: "该申请已被处理" },
        { status: 400 },
      );
    }

    const newStatus = action === "approve" ? "approved" : "rejected";

    // 更新申请状态
    await db.creatorApplication.update({
      where: { id: applicationId },
      data: {
        status: newStatus,
        reviewer_id: admin.id,
        reviewNote: reviewNote || null,
        reviewedAt: new Date(),
      },
    });

    // 如果审核通过，更新用户角色
    if (action === "approve") {
      // 获取用户当前角色
      const userWithRoles = await db.user.findUnique({
        where: { id: application.user_id },
        include: {
          userRoles: {
            include: {
              role: true,
            },
          },
        },
      });

      if (userWithRoles) {
        // 确定用户当前角色
        let currentRole = "user";
        if (userWithRoles.userRoles && userWithRoles.userRoles.length > 0) {
          const roleIds = userWithRoles.userRoles.map((ur) => ur.role.roleId);
          if (roleIds.includes("super_admin")) {
            currentRole = "super_admin";
          } else if (roleIds.includes("admin")) {
            currentRole = "admin";
          } else if (roleIds.includes("creator")) {
            currentRole = "creator";
          }
        }

        // 记录角色变更历史
        await db.userRoleHistory.create({
          data: {
            userId: application.user_id,
            oldRole: currentRole,
            newRole: "creator",
            reason: "创作者申请审核通过",
            operatorId: admin.id,
          },
        });

        // 更新用户角色 - 需要确保 creator 角色存在
        const creatorRole = await db.roleConfig.findUnique({
          where: { roleId: "creator" },
        });

        if (creatorRole) {
          // 移除其他角色，只保留 creator
          await db.userRole.deleteMany({
            where: { userId: application.user_id },
          });

          // 分配 creator 角色
          await db.userRole.create({
            data: {
              userId: application.user_id,
              roleId: "creator",
            },
          });
        }

        // 发送普通通知给用户
        await db.notification.create({
          data: {
            userId: application.user_id,
            type: "system",
            title: "创作者申请已通过",
            content: `恭喜！您的创作者申请已通过审核，您现在可以发布资源了。`,
            isRead: false,
          },
        });

        // 创建弹窗通知（用户登录时显示）
        await db.popupNotification.create({
          data: {
            userId: application.user_id,
            type: "creator_approved",
            title: "🎉 恭喜您成为创作者！",
            content: `您的创作者申请已通过审核，现在您可以：\n• 发布资源文件\n• 参与悬赏任务\n• 获得收益分成\n\n期待您的优质内容！`,
            link: "/creator/upload",
            link_text: "立即发布资源",
            is_shown: false,
            is_dismissed: false,
          },
        });
      }
    } else {
      // 发送拒绝通知
      await db.notification.create({
        data: {
          userId: application.user_id,
          type: "system",
          title: "创作者申请未通过",
          content: `很遗憾，您的创作者申请未通过审核。${reviewNote ? `原因：${reviewNote}` : ""}`,
          isRead: false,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: action === "approve" ? "审核通过" : "审核拒绝",
    });
  } catch (error) {
    console.error("审核创作者申请失败:", error);
    return NextResponse.json(
      { success: false, message: "审核失败" },
      { status: 500 },
    );
  }
}
