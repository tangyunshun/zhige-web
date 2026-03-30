import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
// 角色名称现在从数据库中获取，不再使用硬编码映射

function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "用户ID不能为空" },
        { status: 400 },
      );
    }

    // 获取用户详情
    const user = await db.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        role: true,
        status: true,
        createdAt: true,
        userProfile: {
          select: {
            nickname: true,
            avatar: true,
            level: true,
            points: true,
            updatedAt: true,
            email: true,
            phone: true,
            deletionRequestedAt: true,
            bio: true,
            gender: true,
            tags: true,
            ageRange: true,
            location: true,
          },
        },
        riskScore: {
          select: {
            score: true,
            level: true,
          },
        },
        loginLogs: {
          select: {
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
        _count: {
          select: {
            posts: true,
            resources: true,
            downloadRecords: true,
            followers: true,
            following: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 },
      );
    }

    // 获取所有启用的角色配置，包括名称和优先级
    const roleConfigs = await db.roleConfig.findMany({
      where: { isActive: true },
      select: { roleId: true, name: true },
      orderBy: { roleId: "asc" },
    });

    // 创建角色ID到名称的映射
    const roleNameMap: Record<string, string> = {};
    roleConfigs.forEach((config) => {
      roleNameMap[config.roleId] = config.name;
    });

    // 计算用户角色（从user.role字段获取）
    const userRole = user.role || "user";

    // 从 UserProfile.tags 字段获取用户标签
    let userTags: string[] = [];
    if (user.userProfile?.tags) {
      try {
        // 尝试解析 tags 字段为数组
        const tags = JSON.parse(user.userProfile.tags);
        if (Array.isArray(tags)) {
          userTags = tags;
        } else {
          userTags = [user.userProfile.tags];
        }
      } catch (error) {
        // 如果解析失败，将其作为单个标签处理
        userTags = [user.userProfile.tags];
      }
    }

    // 格式化用户详情
    const formattedUser = {
      id: user.id,
      username: user.username,
      nickname: user.userProfile?.nickname || user.username,
      avatar: user.userProfile?.avatar,
      role: userRole,
      roleName: roleNameMap[userRole] || userRole,
      level: user.userProfile?.level || 1,
      points: user.userProfile?.points || 0,
      email: user.userProfile?.email,
      phone: user.userProfile?.phone,
      bio: user.userProfile?.bio,
      gender:
        user.userProfile?.gender === 1
          ? "male"
          : user.userProfile?.gender === 2
            ? "female"
            : user.userProfile?.gender === 3
              ? "other"
              : undefined,
      ageRange: user.userProfile?.ageRange,
      location: user.userProfile?.location,
      tags: userTags,
      lastActive: user.loginLogs?.[0]?.createdAt
        ? formatDateTime(user.loginLogs[0].createdAt)
        : formatDateTime(user.createdAt),
      joined: formatDate(user.createdAt),
      status: user.status || "active",
      riskScore: user.riskScore?.score || 0,
      riskLevel: user.riskScore?.level || "low",
      stats: {
        posts: user._count.posts || 0,
        resources: user._count.resources || 0,
        downloads: user._count.downloadRecords || 0,
        followers: user._count.followers || 0,
        following: user._count.following || 0,
      },
      riskStats: {
        anomalies: 0,
        violations: 0,
        reports: 0,
      },
    };

    const response = NextResponse.json({
      success: true,
      data: formattedUser,
    });

    // 设置正确的 Content-Type 头，解决乱码问题
    response.headers.set("Content-Type", "application/json; charset=utf-8");

    return response;
  } catch (error) {
    console.error("获取用户详情失败:", error);
    return NextResponse.json(
      { success: false, message: "获取用户详情失败" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (!id) {
      return NextResponse.json(
        { success: false, message: "用户ID不能为空" },
        { status: 400 },
      );
    }

    // 检查用户是否存在
    const user = await db.user.findUnique({
      where: { id },
      include: { userProfile: true },
    });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 },
      );
    }

    // 开始事务
    await db.$transaction(async (prisma) => {
      // 更新用户基本信息
      if (body.status) {
        await prisma.user.update({
          where: { id },
          data: { status: body.status },
        });
      }

      // 更新用户角色
      if (body.role) {
        console.log(`更新用户 ${id} 的角色为 ${body.role}`);

        // 检查角色是否存在且启用
        const roleExists = await prisma.roleConfig.findUnique({
          where: { roleId: body.role },
        });

        if (!roleExists) {
          console.error(`角色 ${body.role} 不存在`);
          throw new Error("角色不存在");
        }

        if (!roleExists.isActive) {
          console.error(`角色 ${body.role} 已禁用`);
          throw new Error("角色已禁用，无法选择");
        }

        console.log(`角色 ${body.role} 存在，开始更新用户角色`);

        // 删除用户现有的所有角色
        const deletedRoles = await prisma.userRole.deleteMany({
          where: { userId: id },
        });
        console.log(`删除了 ${deletedRoles.count} 个现有角色`);

        // 添加新角色
        const newRole = await prisma.userRole.create({
          data: {
            userId: id,
            roleId: body.role,
          },
        });
        console.log(`添加了新角色: ${newRole.roleId}`);
      }

      // 更新用户等级
      if (body.level !== undefined) {
        if (user.userProfile) {
          await prisma.userProfile.update({
            where: { userId: id },
            data: { level: body.level },
          });
        } else {
          await prisma.userProfile.create({
            data: {
              userId: id,
              level: body.level,
              points: 0,
              experience: 0,
            },
          });
        }
      }

      // 更新用户详细信息
      const profileUpdates: any = {};
      if (body.nickname !== undefined) profileUpdates.nickname = body.nickname;
      if (body.email !== undefined) {
        if (body.email.trim() !== "") {
          // 检查邮箱是否已被其他用户使用
          const existingUserWithEmail = await prisma.userProfile.findUnique({
            where: { email: body.email },
            include: { user: true },
          });

          if (existingUserWithEmail && existingUserWithEmail.userId !== id) {
            throw new Error("邮箱已被其他用户使用");
          }
          profileUpdates.email = body.email;
        } else {
          // 空邮箱设置为null，避免唯一约束冲突
          profileUpdates.email = null;
        }
      }
      if (body.phone !== undefined) profileUpdates.phone = body.phone;
      if (body.avatar !== undefined) profileUpdates.avatar = body.avatar;
      if (body.gender !== undefined) {
        profileUpdates.gender =
          body.gender === "male"
            ? 1
            : body.gender === "female"
              ? 2
              : body.gender === "other"
                ? 3
                : null;
      }
      if (body.bio !== undefined) profileUpdates.bio = body.bio;
      if (body.tags !== undefined) {
        // 更新 UserProfile.tags 字段
        profileUpdates.tags = JSON.stringify(body.tags);
      }
      if (body.ageRange !== undefined) profileUpdates.ageRange = body.ageRange;
      if (body.location !== undefined) profileUpdates.location = body.location;

      if (Object.keys(profileUpdates).length > 0) {
        if (user.userProfile) {
          await prisma.userProfile.update({
            where: { userId: id },
            data: profileUpdates,
          });
        } else {
          await prisma.userProfile.create({
            data: {
              userId: id,
              ...profileUpdates,
              level: 1,
              points: 0,
              experience: 0,
            },
          });
        }
      }
    });

    return NextResponse.json({
      success: true,
      message: "用户信息更新成功",
    });
  } catch (error) {
    console.error("更新用户信息失败:", error);
    const errorMessage =
      error instanceof Error ? error.message : "更新用户信息失败";
    return NextResponse.json(
      { success: false, message: errorMessage },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "用户ID不能为空" },
        { status: 400 },
      );
    }

    // 检查用户是否存在
    const user = await db.user.findUnique({ where: { id } });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 },
      );
    }

    // 删除用户
    await db.user.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "用户删除成功",
    });
  } catch (error) {
    console.error("删除用户失败:", error);
    return NextResponse.json(
      { success: false, message: "删除用户失败" },
      { status: 500 },
    );
  }
}
