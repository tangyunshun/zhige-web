import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

async function checkVipPermission(user: any): Promise<boolean> {
  const userRoles = user.userRoles?.map((ur: any) => ur.role.roleId) || [];
  return userRoles.includes("super_admin") || userRoles.includes("admin");
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkVipPermission(user);
    if (!hasPermission) {
      return NextResponse.json(
        { error: "没有权限查看VIP会员" },
        { status: 403 },
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const status = searchParams.get("status");
    const levelId = searchParams.get("levelId");
    const autoRenew = searchParams.get("autoRenew");
    const search = searchParams.get("search");
    const dateRange = searchParams.get("dateRange");
    const year = searchParams.get("year");
    const month = searchParams.get("month");

    const where: any = {};

    if (status && status !== "all") {
      where.status = status;
    } else if (levelId && levelId !== "all") {
      // 当筛选特定等级的会员时，默认只显示未取消的会员
      where.status = { not: "cancelled" };
    }

    if (levelId && levelId !== "all") {
      where.levelId = parseInt(levelId);
    }

    if (autoRenew && autoRenew !== "all") {
      where.autoRenew = autoRenew === "true";
    }

    if (search) {
      where.user = {
        OR: [
          { username: { contains: search } },
          { userProfile: { nickname: { contains: search } } },
        ],
      };
    }

    if (dateRange && dateRange !== "all") {
      const days = parseInt(dateRange);
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      where.createdAt = {
        gte: startDate,
      };
    }

    if (year && month) {
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
      where.createdAt = {
        gte: startDate,
        lte: endDate,
      };
    }

    // 构建查询条件，排除超管和管理员
    const whereWithRoleExclusion: any = {
      ...where,
      user: {
        ...where.user,
        NOT: {
          userRoles: {
            some: {
              roleId: {
                in: ["super_admin", "admin"],
              },
            },
          },
        },
      },
    };

    const [members, total] = await Promise.all([
      prisma.vipMembership.findMany({
        where: whereWithRoleExclusion,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              createdAt: true,
              userProfile: {
                select: {
                  nickname: true,
                  avatar: true,
                },
              },
            },
          },
          level: true,
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.vipMembership.count({ where: whereWithRoleExclusion }),
    ]);

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // 构建统计数据的筛选条件，同样排除超管和管理员
    const statsWhere = {
      ...where,
      user: {
        ...where.user,
        NOT: {
          userRoles: {
            some: {
              roleId: {
                in: ["super_admin", "admin"],
              },
            },
          },
        },
      },
    };

    const [
      totalMembers,
      newMembersThisMonth,
      autoRenewCount,
      totalSpentResult,
    ] = await Promise.all([
      prisma.vipMembership.count({ where: { status: { not: "cancelled" } } }), // 总会员数不包括已取消的
      prisma.vipMembership.count({
        where: {
          ...statsWhere,
          status: { not: "cancelled" }, // 新会员不包括已取消的
          createdAt: {
            gte:
              year && month
                ? new Date(parseInt(year), parseInt(month) - 1, 1)
                : startOfMonth,
            lte:
              year && month
                ? new Date(parseInt(year), parseInt(month), 0, 23, 59, 59)
                : new Date(),
          },
        },
      }),
      prisma.vipMembership.count({
        where: {
          ...statsWhere,
          autoRenew: true,
          status: { not: "cancelled" }, // 自动续费不包括已取消的
        },
      }),
      prisma.vipMembership.aggregate({
        where: {
          ...statsWhere,
          status: { not: "cancelled" }, // 总收入不包括已取消的
        },
        _sum: {
          totalSpent: true,
        },
      }),
    ]);

    const formattedMembers = members.map((member) => ({
      id: member.id,
      userId: member.userId,
      username: member.user.username,
      nickname: member.user.userProfile?.nickname || member.user.username,
      avatar: member.user.userProfile?.avatar || null,
      level: member.levelId,
      levelName: member.level.name,
      startDate: member.startDate.toISOString(),
      endDate: member.endDate.toISOString(),
      status: member.status,
      autoRenew: member.autoRenew,
      totalSpent: Number(member.totalSpent),
      privileges: member.level.privileges
        ? JSON.parse(member.level.privileges)
        : [],
      createdAt: member.createdAt.toISOString(),
      userJoinedAt: member.user.createdAt.toISOString(),
    }));

    const renewalRate =
      totalMembers > 0
        ? ((autoRenewCount / totalMembers) * 100).toFixed(1)
        : "0";

    return NextResponse.json({
      members: formattedMembers,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      stats: {
        totalMembers,
        newMembersThisMonth,
        totalRevenue: Number(totalSpentResult._sum.totalSpent || 0),
        autoRenewCount,
        renewalRate,
      },
    });
  } catch (error) {
    console.error("获取VIP会员列表失败:", error);
    return NextResponse.json({ error: "获取VIP会员列表失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkVipPermission(user);
    if (!hasPermission) {
      return NextResponse.json(
        { error: "没有权限编辑VIP会员" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { action, memberIds, data } = body;

    if (action === "batchUpdate" && memberIds?.length > 0) {
      if (data.status !== undefined) {
        await prisma.vipMembership.updateMany({
          where: { id: { in: memberIds } },
          data: { status: data.status },
        });
      }

      if (data.autoRenew !== undefined) {
        await prisma.vipMembership.updateMany({
          where: { id: { in: memberIds } },
          data: { autoRenew: data.autoRenew },
        });
      }

      return NextResponse.json({
        success: true,
        message: "批量更新成功",
      });
    }

    return NextResponse.json({
      success: true,
      message: "操作成功",
    });
  } catch (error) {
    console.error("会员操作失败:", error);
    return NextResponse.json({ error: "会员操作失败" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkVipPermission(user);
    if (!hasPermission) {
      return NextResponse.json(
        { error: "没有权限编辑VIP会员" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { id, levelId, status, autoRenew, endDate } = body;

    if (!id) {
      return NextResponse.json({ error: "缺少会员ID" }, { status: 400 });
    }

    const updateData: any = {};
    if (levelId !== undefined) updateData.levelId = levelId;
    if (status !== undefined) updateData.status = status;
    if (autoRenew !== undefined) updateData.autoRenew = autoRenew;
    if (endDate !== undefined) updateData.endDate = new Date(endDate);

    await prisma.vipMembership.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "更新成功",
    });
  } catch (error) {
    console.error("会员更新失败:", error);
    return NextResponse.json({ error: "会员更新失败" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkVipPermission(user);
    if (!hasPermission) {
      return NextResponse.json(
        { error: "没有权限编辑VIP会员" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json({ error: "缺少会员ID" }, { status: 400 });
    }

    const data: any = {};
    if (updateData.status !== undefined) data.status = updateData.status;
    if (updateData.autoRenew !== undefined)
      data.autoRenew = updateData.autoRenew;
    if (updateData.levelId !== undefined) data.levelId = updateData.levelId;
    if (updateData.endDate !== undefined)
      data.endDate = new Date(updateData.endDate);

    // 首先获取会员信息
    const membership = await prisma.vipMembership.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!membership) {
      return NextResponse.json({ error: "会员不存在" }, { status: 404 });
    }

    // 使用事务确保数据一致性
    await prisma.$transaction(async (tx) => {
      // 更新会员状态
      const updatedMembership = await tx.vipMembership.update({
        where: { id },
        data: data,
      });

      // 如果是取消会员，同时更新用户角色，移除 VIP 角色
      if (updateData.status === "cancelled") {
        console.log(
          `取消会员: 用户 ID ${membership.userId}, 用户名 ${membership.user.username}`,
        );

        // 从数据库查询角色ID，而不是硬编码
        const vipRoleConfig = await tx.roleConfig.findUnique({
          where: { roleId: "vip" },
        });
        const userRoleConfig = await tx.roleConfig.findUnique({
          where: { roleId: "user" },
        });

        if (!vipRoleConfig || !userRoleConfig) {
          console.error("角色配置不存在");
          throw new Error("角色配置不存在");
        }

        // 检查用户当前的角色
        const userRoles = await tx.userRole.findMany({
          where: {
            userId: membership.userId,
          },
        });
        console.log(`用户当前角色:`, userRoles);

        // 移除用户的 VIP 角色
        const deleteResult = await tx.userRole.deleteMany({
          where: {
            userId: membership.userId,
            roleId: vipRoleConfig.roleId,
          },
        });
        console.log(`移除 VIP 角色结果:`, deleteResult);

        // 检查用户移除后的角色
        const updatedUserRoles = await tx.userRole.findMany({
          where: {
            userId: membership.userId,
          },
        });
        console.log(`用户移除后的角色:`, updatedUserRoles);

        // 如果用户没有其他角色，添加默认的 user 角色
        if (updatedUserRoles.length === 0) {
          const createResult = await tx.userRole.create({
            data: {
              userId: membership.userId,
              roleId: userRoleConfig.roleId,
            },
          });
          console.log(`添加默认 user 角色结果:`, createResult);
        }
      }
    });

    return NextResponse.json({
      success: true,
      message: "更新成功",
    });
  } catch (error) {
    console.error("会员更新失败:", error);
    return NextResponse.json({ error: "会员更新失败" }, { status: 500 });
  }
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
