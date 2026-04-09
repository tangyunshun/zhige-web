import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
async function checkVipPermission(user: any): Promise<boolean> {
  const userRoles = user.userRoles?.map((ur: any) => ur.role.roleId) || [];
  return userRoles.includes("super_admin") || userRoles.includes("admin") || user.role === "super_admin" || user.role === "admin";
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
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
        ...(where.user || {}),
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
        ...(where.user || {}),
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

    // 先获取所有 VIP 等级的特权关联
    const vipLevelPrivileges = await prisma.vipLevelPrivilege.findMany();
    
    // 获取所有 VIP 特权数据
    const allVipPrivileges = await prisma.vipPrivilege.findMany({
      where: { isActive: true },
    });
    const privilegeById = new Map(allVipPrivileges.map((p) => [p.id, p]));
    
    // 构建等级 ID 到特权的映射（包含名称和数值）
    const levelPrivilegesMap = new Map<number, { name: string; value: number; unit: string }[]>();
    vipLevelPrivileges.forEach((p) => {
      if (!levelPrivilegesMap.has(p.vipLevelId)) {
        levelPrivilegesMap.set(p.vipLevelId, []);
      }
      const privileges = levelPrivilegesMap.get(p.vipLevelId)!;
      
      // 处理 privilege_id 关联的特权
      if (p.privilegeId && privilegeById.has(p.privilegeId)) {
        const privilege = privilegeById.get(p.privilegeId)!;
        // 从特权名称中去掉括号内的单位，提取纯名称
        const nameWithoutUnit = privilege.name.replace(/\([^)]+\)/g, "").trim();
        // 从特权名称中提取单位（括号内的内容）
        const unitMatch = privilege.name.match(/\(([^)]+)\)/);
        const unit = unitMatch ? unitMatch[1] : "次";
        privileges.push({
          name: nameWithoutUnit,
          value: Number(p.value),
          unit: unit,
        });
      }
    });

    const formattedMembers = members.map((member) => {
      const startDate = member.startDate;
      const endDate = member.endDate;
      
      // 格式化日期时间：YYYY-MM-DD HH:mm
      const formatDateTime = (date: Date) => {
        const dateStr = date.toISOString().split('T')[0];
        const timeStr = date.toTimeString().split(' ')[0].substring(0, 5);
        return `${dateStr} ${timeStr}`;
      };
      
      // 状态中文化
      const statusMap: Record<string, string> = {
        active: '生效中',
        expired: '已过期',
        pending: '待支付',
        cancelled: '已取消',
      };
      
      return {
        id: member.id,
        userId: member.userId,
        username: member.user.username,
        nickname: member.user.userProfile?.nickname || member.user.username,
        avatar: member.user.userProfile?.avatar || null,
        level: member.levelId,
        levelName: member.level.name,
        startDate: startDate.toISOString().split('T')[0],
        startTime: startDate.toTimeString().split(' ')[0].substring(0, 5),
        endDate: endDate.toISOString().split('T')[0],
        endTime: endDate.toTimeString().split(' ')[0].substring(0, 5),
        startDateTime: formatDateTime(startDate),
        endDateTime: formatDateTime(endDate),
        status: statusMap[member.status] || member.status,
        autoRenew: member.autoRenew ? '是' : '否',
        totalSpent: Number(member.totalSpent),
        privileges: levelPrivilegesMap.get(member.levelId) || [],
        createdAt: member.createdAt.toISOString(),
        userJoinedAt: member.user.createdAt.toISOString().split('T')[0],
      };
    });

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
    const user = await getAuthUser(request);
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
    const { membershipId, duration, autoRenew, action, memberIds, data } = body;

    // 处理续费操作
    if (membershipId && duration) {
      const membership = await prisma.vipMembership.findUnique({
        where: { id: membershipId },
      });

      if (!membership) {
        return NextResponse.json({ error: "会员不存在" }, { status: 404 });
      }

      const newEndDate = new Date(membership.endDate);
      newEndDate.setDate(newEndDate.getDate() + duration);

      await prisma.vipMembership.update({
        where: { id: membershipId },
        data: {
          endDate: newEndDate,
          autoRenew: autoRenew !== undefined ? autoRenew : membership.autoRenew,
          status: "active",
        },
      });

      return NextResponse.json({
        success: true,
        message: "续费成功",
      });
    }

    // 处理批量更新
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

    // 处理批量操作
    if (action && memberIds?.length > 0) {
      if (action === "renew" && data.duration) {
        for (const id of memberIds) {
          const membership = await prisma.vipMembership.findUnique({
            where: { id },
          });

          if (membership) {
            const newEndDate = new Date(membership.endDate);
            newEndDate.setDate(newEndDate.getDate() + data.duration);

            await prisma.vipMembership.update({
              where: { id },
              data: {
                endDate: newEndDate,
                autoRenew: data.autoRenew !== undefined ? data.autoRenew : membership.autoRenew,
                status: "active",
              },
            });
          }
        }
      } else if (action === "changeLevel" && data.levelId) {
        await prisma.vipMembership.updateMany({
          where: { id: { in: memberIds } },
          data: { levelId: data.levelId },
        });
      } else if (action === "toggleAutoRenew") {
        await prisma.vipMembership.updateMany({
          where: { id: { in: memberIds } },
          data: { autoRenew: data.autoRenew !== undefined ? data.autoRenew : true },
        });
      }

      return NextResponse.json({
        success: true,
        message: "批量操作成功",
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
    const user = await getAuthUser(request);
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
    const { membershipId, levelId, id, status, autoRenew, endDate } = body;

    const updateId = membershipId || id;

    if (!updateId) {
      return NextResponse.json({ error: "缺少会员ID" }, { status: 400 });
    }

    const updateData: any = {};
    if (levelId !== undefined) updateData.levelId = levelId;
    if (status !== undefined) updateData.status = status;
    if (autoRenew !== undefined) updateData.autoRenew = autoRenew;
    if (endDate !== undefined) updateData.endDate = new Date(endDate);

    await prisma.vipMembership.update({
      where: { id: updateId },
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
    const user = await getAuthUser(request);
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
    const { id, membershipIds, action, data, ...updateData } = body;

    // 处理批量操作
    if (membershipIds && action) {
      if (action === "renew" && data?.duration) {
        for (const membershipId of membershipIds) {
          const membership = await prisma.vipMembership.findUnique({
            where: { id: membershipId },
          });

          if (membership) {
            const newEndDate = new Date(membership.endDate);
            newEndDate.setDate(newEndDate.getDate() + data.duration);

            await prisma.vipMembership.update({
              where: { id: membershipId },
              data: {
                endDate: newEndDate,
                autoRenew: data.autoRenew !== undefined ? data.autoRenew : membership.autoRenew,
                status: "active",
              },
            });
          }
        }
      } else if (action === "changeLevel" && data?.levelId) {
        await prisma.vipMembership.updateMany({
          where: { id: { in: membershipIds } },
          data: { levelId: data.levelId },
        });
      } else if (action === "toggleAutoRenew") {
        await prisma.vipMembership.updateMany({
          where: { id: { in: membershipIds } },
          data: { autoRenew: data?.autoRenew !== undefined ? data.autoRenew : true },
        });
      }

      return NextResponse.json({
        success: true,
        message: "批量操作成功",
      });
    }

    const updateId = id || (body as any).membershipId;

    if (!updateId) {
      return NextResponse.json({ error: "缺少会员ID" }, { status: 400 });
    }

    const updateDataObj: any = {};
    if (updateData.status !== undefined) updateDataObj.status = updateData.status;
    if (updateData.autoRenew !== undefined)
      updateDataObj.autoRenew = updateData.autoRenew;
    if (updateData.levelId !== undefined) updateDataObj.levelId = updateData.levelId;
    if (updateData.endDate !== undefined)
      updateDataObj.endDate = new Date(updateData.endDate);

    // 首先获取会员信息
    const membership = await prisma.vipMembership.findUnique({
      where: { id: updateId },
      include: { user: true },
    });

    if (!membership) {
      return NextResponse.json({ error: "会员不存在" }, { status: 404 });
    }

    // 使用事务确保数据一致性
    await prisma.$transaction(async (tx) => {
      // 更新会员状态
      const updatedMembership = await tx.vipMembership.update({
        where: { id: updateId },
        data: updateDataObj,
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
