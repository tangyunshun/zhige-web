import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

// 获取创作者申请列表
export async function GET(request: NextRequest) {
  try {
    // 验证管理员权限
    const cookieStore = cookies();
    const userId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    // 检查是否为管理员
    const admin = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!admin || (admin.role !== "admin" && admin.role !== "super_admin")) {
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
    const applications = await prisma.creatorApplication.findMany({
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

    // 格式化数据
    const formattedApplications = applications.map((app) => ({
      id: app.id,
      userId: app.userId,
      username: app.user.username,
      nickname: app.user.userProfile?.nickname || app.user.username,
      avatar: app.user.userProfile?.avatar,
      realName: app.realName,
      idNumber: app.idNumber,
      industry: app.industry,
      expertise: app.expertise,
      experience: app.experience,
      sampleWork: app.sampleWork,
      motivation: app.motivation,
      status: app.status,
      reviewerId: app.reviewerId,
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
    const cookieStore = cookies();
    const adminId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    // 检查是否为管理员
    const admin = await prisma.user.findUnique({
      where: { id: adminId },
      select: { role: true },
    });

    if (!admin || (admin.role !== "admin" && admin.role !== "super_admin")) {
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
    const application = await prisma.creatorApplication.findUnique({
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
    await prisma.creatorApplication.update({
      where: { id: applicationId },
      data: {
        status: newStatus,
        reviewerId: adminId,
        reviewNote: reviewNote || null,
        reviewedAt: new Date(),
      },
    });

    // 如果审核通过，更新用户角色
    if (action === "approve") {
      // 获取用户当前角色
      const user = await prisma.user.findUnique({
        where: { id: application.userId },
        select: { role: true },
      });

      if (user) {
        // 记录角色变更历史
        await prisma.userRoleHistory.create({
          data: {
            userId: application.userId,
            oldRole: user.role,
            newRole: "creator",
            reason: "创作者申请审核通过",
            operatorId: adminId,
          },
        });

        // 更新用户角色
        await prisma.user.update({
          where: { id: application.userId },
          data: { role: "creator" },
        });

        // 发送普通通知给用户
        await prisma.notification.create({
          data: {
            userId: application.userId,
            type: "system",
            title: "创作者申请已通过",
            content: `恭喜！您的创作者申请已通过审核，您现在可以发布资源了。`,
            isRead: false,
          },
        });

        // 创建弹窗通知（用户登录时显示）
        await prisma.popupNotification.create({
          data: {
            userId: application.userId,
            type: "creator_approved",
            title: "🎉 恭喜您成为创作者！",
            content: `您的创作者申请已通过审核，现在您可以：\n• 发布资源文件\n• 参与悬赏任务\n• 获得收益分成\n\n期待您的优质内容！`,
            link: "/creator/upload",
            linkText: "立即发布资源",
            isShown: false,
            isDismissed: false,
          },
        });
      }
    } else {
      // 发送拒绝通知
      await prisma.notification.create({
        data: {
          userId: application.userId,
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
