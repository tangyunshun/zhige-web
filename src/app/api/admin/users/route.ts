import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";

// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
function formatTimeAgo(date: Date | string): string {
  const now = Date.now();
  const time = new Date(date).getTime();
  const diff = now - time;

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const month = 30 * day;
  const year = 365 * day;

  if (diff < minute) return "刚刚";
  if (diff < hour) return `${Math.floor(diff / minute)}分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)}小时前`;
  if (diff < month) return `${Math.floor(diff / day)}天前`;
  if (diff < year) return `${Math.floor(diff / month)}个月前`;
  return `${Math.floor(diff / year)}年前`;
}

function getOrderBy(sortBy: string): any {
  switch (sortBy) {
    case "lastActive":
      return { userProfile: { updatedAt: "desc" } };
    case "points":
      return { userProfile: { points: "desc" } };
    case "level":
      return { userProfile: { level: "desc" } };
    case "joined":
    default:
      return { createdAt: "desc" };
  }
}

function formatDate(date: Date | string): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function GET(request: NextRequest) {
  const permissionResult = await requirePermission("admin_user.list");

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, message: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || "";
    const status = searchParams.get("status") || "";
    const sortBy = searchParams.get("sortBy") || "joined";
    const riskLevel = searchParams.get("riskLevel") || "";
    const minLevel = parseInt(searchParams.get("minLevel") || "1");
    const maxLevel = parseInt(searchParams.get("maxLevel") || "5");
    const minPoints = parseInt(searchParams.get("minPoints") || "0");
    const maxPoints = parseInt(searchParams.get("maxPoints") || "10000");
    const startJoinedDate = searchParams.get("startJoinedDate") || "";
    const endJoinedDate = searchParams.get("endJoinedDate") || "";
    const startLastActiveDate = searchParams.get("startLastActiveDate") || "";
    const endLastActiveDate = searchParams.get("endLastActiveDate") || "";

    // 获取所有启用的角色信息（用于显示角色名称和颜色）
    const roleConfigs = await db.roleConfig.findMany({
      where: { isActive: true },
      select: { roleId: true, name: true, color: true },
    });
    const roleInfoMap = new Map();
    roleConfigs.forEach((r) => {
      roleInfoMap.set(r.roleId, { name: r.name, color: r.color });
    });

    // 构建查询条件
    const where: any = {};
    const whereForStats: any = {}; // 用于 VIP 统计，排除 VIP 筛选条件
    const conditions: any[] = [];
    const conditionsForStats: any[] = []; // 不包含 VIP 筛选条件

    if (search) {
      conditions.push({
        OR: [
          { username: { contains: search } },
          {
            userProfile: { nickname: { contains: search } },
          },
          { userProfile: { email: { contains: search } } },
        ],
      });
      conditionsForStats.push({
        OR: [
          { username: { contains: search } },
          {
            userProfile: { nickname: { contains: search } },
          },
          { userProfile: { email: { contains: search } } },
        ],
      });
    }

    // 角色筛选 - 使用 User 表的 role 字段
    // VIP 会员筛选特殊处理：从 vip_membership 表查询有效的 VIP 会员用户 ID
    if (role) {
      if (role === "vip") {
        // VIP 会员：从 vip_membership 表查询当前有效的会员用户 ID
        const vipMemberships = await db.vipMembership.findMany({
          where: {
            status: { not: "cancelled" },
            endDate: { gte: new Date() },
          },
          select: { userId: true },
        });
        const vipUserIds = vipMemberships.map((m) => m.userId);
        conditions.push({
          id: { in: vipUserIds },
        });
        // 统计时不包含 VIP 筛选条件
      } else if (role === "non_vip") {
        // 非 VIP 用户：排除 vip_membership 表中当前有效的会员
        const vipMemberships = await db.vipMembership.findMany({
          where: {
            status: { not: "cancelled" },
            endDate: { gte: new Date() },
          },
          select: { userId: true },
        });
        const vipUserIds = vipMemberships.map((m) => m.userId);
        conditions.push({
          id: { notIn: vipUserIds },
        });
        // 统计时不包含非 VIP 筛选条件
      } else {
        // 其他角色正常筛选
        conditions.push({
          role: role,
        });
        conditionsForStats.push({
          role: role,
        });
      }
    }

    if (status) {
      conditions.push({ status: status });
      conditionsForStats.push({ status: status });
    }

    // 等级范围筛选
    if (minLevel > 1 || maxLevel < 5) {
      conditions.push({
        userProfile: {
          level: {
            gte: minLevel,
            lte: maxLevel,
          },
        },
      });
      conditionsForStats.push({
        userProfile: {
          level: {
            gte: minLevel,
            lte: maxLevel,
          },
        },
      });
    }

    // 积分范围筛选
    if (minPoints > 0 || maxPoints < 10000) {
      conditions.push({
        userProfile: {
          points: {
            gte: minPoints,
            lte: maxPoints,
          },
        },
      });
      conditionsForStats.push({
        userProfile: {
          points: {
            gte: minPoints,
            lte: maxPoints,
          },
        },
      });
    }

    // 注册时间范围筛选
    if (startJoinedDate) {
      conditions.push({
        createdAt: {
          gte: new Date(startJoinedDate),
        },
      });
      conditionsForStats.push({
        createdAt: {
          gte: new Date(startJoinedDate),
        },
      });
    }

    if (endJoinedDate) {
      const endDate = new Date(endJoinedDate);
      endDate.setHours(23, 59, 59, 999);
      conditions.push({
        createdAt: {
          lte: endDate,
        },
      });
      conditionsForStats.push({
        createdAt: {
          lte: endDate,
        },
      });
    }

    // 最后活跃时间范围筛选
    if (startLastActiveDate) {
      conditions.push({
        userProfile: {
          updatedAt: {
            gte: new Date(startLastActiveDate),
          },
        },
      });
      conditionsForStats.push({
        userProfile: {
          updatedAt: {
            gte: new Date(startLastActiveDate),
          },
        },
      });
    }

    if (endLastActiveDate) {
      const endDate = new Date(endLastActiveDate);
      endDate.setHours(23, 59, 59, 999);
      conditions.push({
        userProfile: {
          updatedAt: {
            lte: endDate,
          },
        },
      });
      conditionsForStats.push({
        userProfile: {
          updatedAt: {
            lte: endDate,
          },
        },
      });
    }

    // 风险等级筛选
    if (riskLevel) {
      // 获取指定风险等级的用户 ID
      const riskUsers = await db.userRiskScore.findMany({
        where: {
          level: riskLevel,
        },
        select: {
          userId: true,
        },
      });
      const riskUserIds = riskUsers.map((r) => r.userId);
      conditions.push({
        id: { in: riskUserIds },
      });
      conditionsForStats.push({
        id: { in: riskUserIds },
      });
    }

    if (conditions.length > 0) {
      where.AND = conditions;
    }

    if (conditionsForStats.length > 0) {
      whereForStats.AND = conditionsForStats;
    }

    // 获取用户列表
    console.log("API - where条件:", JSON.stringify(where, null, 2));
    console.log("API - sortBy:", sortBy);
    console.log("API - page:", page);
    console.log("API - limit:", limit);

    let users: any[] = [];
    let total = 0;

    try {
      users = await db.user.findMany({
        where,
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
              bio: true,
              gender: true,
              tags: true,
              ageRange: true,
              location: true,
            },
          },
          loginDevices: {
            select: {
              lastActive: true,
              isActive: true,
            },
            where: {
              isActive: true,
            },
            orderBy: {
              lastActive: "desc",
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
        orderBy: getOrderBy(sortBy),
        skip: (page - 1) * limit,
        take: limit,
      });
      console.log("API - users.length:", users.length);

      total = await db.user.count({ where });
      console.log("API - total:", total);
    } catch (dbError) {
      console.error("数据库查询失败:", dbError);
      const errorMessage =
        dbError instanceof Error ? dbError.message : String(dbError);
      console.error("数据库错误详情:", errorMessage);
      return NextResponse.json(
        { success: false, message: `数据库查询失败: ${errorMessage}` },
        { status: 500 },
      );
    }

    // 从 UserProfile.tags 字段获取用户标签
    const userTagsMap = new Map<string, string[]>();
    users.forEach((user) => {
      if (user.userProfile?.tags) {
        try {
          const tags = JSON.parse(user.userProfile.tags);
          if (Array.isArray(tags)) {
            const validTags = tags.filter((tag: string) => {
              return (
                typeof tag === "string" &&
                tag.trim() !== "" &&
                !/^\?+$/.test(tag)
              );
            });
            if (validTags.length > 0) {
              userTagsMap.set(user.id, validTags);
            }
          }
        } catch (error) {
          const tag = user.userProfile.tags;
          if (
            typeof tag === "string" &&
            tag.trim() !== "" &&
            !/^\?+$/.test(tag)
          ) {
            userTagsMap.set(user.id, [tag]);
          }
        }
      }
    });

    // 获取所有用户的风险分数信息
    const userRiskScores = await db.userRiskScore.findMany({
      select: {
        userId: true,
        score: true,
        level: true,
      },
    });

    // 创建风险分数映射
    const riskScoreMap = new Map();
    userRiskScores.forEach((rs) => {
      riskScoreMap.set(rs.userId, {
        score: rs.score,
        level: rs.level,
      });
    });

    // 获取所有用户的 VIP 会员状态
    const allUserIds = users.map((u) => u.id);
    const vipMemberships = await db.vipMembership.findMany({
      where: {
        userId: { in: allUserIds },
        status: { not: "cancelled" },
        endDate: { gte: new Date() },
      },
      select: {
        userId: true,
        level: {
          select: {
            level: true, // VipLevel 表中的 level 字段
            name: true, // VIP 等级名称
          },
        },
      },
    });
    const vipStatusMap = new Map();
    vipMemberships.forEach((m) => {
      vipStatusMap.set(m.userId, {
        isVip: true,
        vipLevel: m.level?.level || 0,
        vipLevelName: m.level?.name || `VIP${m.level?.level || 0}`,
      });
    });

    // 格式化数据
    const formattedUsers = users.map((user) => {
      const lastActiveTime =
        user.loginDevices[0]?.lastActive ||
        user.userProfile?.updatedAt ||
        user.createdAt;
      const now = new Date();
      const timeDiff = now.getTime() - new Date(lastActiveTime).getTime();
      const twoHours = 2 * 60 * 60 * 1000;
      const isOnline = timeDiff < twoHours;

      // 获取角色信息
      const userRole = user.role || "user";
      const roleInfo = roleInfoMap.get(userRole);

      // 获取风险分数信息
      const riskInfo = riskScoreMap.get(user.id) || { score: 0, level: "low" };

      // 获取 VIP 状态
      const vipStatus = vipStatusMap.get(user.id) || {
        isVip: false,
        vipLevel: 0,
      };

      return {
        id: user.id,
        username: user.username,
        nickname: user.userProfile?.nickname || user.username,
        avatar: user.userProfile?.avatar,
        role: userRole,
        roleName: roleInfo?.name || userRole,
        roleColor: roleInfo?.color || "from-blue-500 to-cyan-600",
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
        tags: userTagsMap.get(user.id) || [],
        lastActive: lastActiveTime,
        isOnline: isOnline,
        joined: formatDate(user.createdAt),
        status: user.status || "active",
        riskScore: riskInfo.score,
        riskLevel: riskInfo.level,
        isVip: vipStatus.isVip,
        vipLevel: vipStatus.vipLevel,
        vipLevelName: vipStatus.vipLevelName,
        stats: {
          posts: user._count.posts || 0,
          resources: user._count.resources || 0,
          downloads: user._count.downloadRecords || 0,
          followers: user._count.followers || 0,
          following: user._count.following || 0,
        },
      };
    });

    // 计算统计数据（基于所有用户，用于顶部概览显示）
    const allUsersForOverview = await db.user.findMany({
      select: {
        id: true,
        status: true,
        role: true,
      },
    });

    // 计算筛选区域统计数据（基于当前筛选条件）
    const allUsersForStats = await db.user.findMany({
      where, // 使用完整的 where 条件
      select: {
        id: true,
        status: true,
        role: true,
      },
    });

    // 获取所有启用的角色
    const activeRoles = await db.roleConfig.findMany({
      where: { isActive: true },
      select: { roleId: true },
    });

    // 初始化所有角色的统计为 0
    const overviewRoleStats: Record<string, number> = {};
    const filterRoleStats: Record<string, number> = {};
    activeRoles.forEach((role) => {
      overviewRoleStats[role.roleId] = 0;
      filterRoleStats[role.roleId] = 0;
    });

    // 统计实际的用户角色（基于所有用户，用于顶部概览）
    allUsersForOverview.forEach((user) => {
      const userRole = user.role || "user";
      if (overviewRoleStats.hasOwnProperty(userRole)) {
        overviewRoleStats[userRole] = (overviewRoleStats[userRole] || 0) + 1;
      }
    });

    // 统计实际的用户角色（基于筛选条件，用于筛选区域）
    allUsersForStats.forEach((user) => {
      const userRole = user.role || "user";
      if (filterRoleStats.hasOwnProperty(userRole)) {
        filterRoleStats[userRole] = (filterRoleStats[userRole] || 0) + 1;
      }
    });

    // 计算风险等级统计（基于所有用户，不受筛选条件影响）
    const userRiskScoresForStats = await db.userRiskScore.findMany({
      select: {
        userId: true,
        score: true,
        level: true,
      },
    });

    const riskLevelStats = {
      low: userRiskScoresForStats.filter((rs) => rs.level === "low").length,
      medium: userRiskScoresForStats.filter((rs) => rs.level === "medium")
        .length,
      high: userRiskScoresForStats.filter((rs) => rs.level === "high").length,
      critical: userRiskScoresForStats.filter((rs) => rs.level === "critical")
        .length,
    };

    // 确保所有风险等级都有值
    const finalRiskLevelStats = {
      low: riskLevelStats.low || 0,
      medium: riskLevelStats.medium || 0,
      high: riskLevelStats.high || 0,
      critical: riskLevelStats.critical || 0,
    };

    // 统计 VIP 会员数（基于所有用户，用于顶部概览）
    const allUserIdsForOverview = allUsersForOverview.map((u) => u.id);
    const overviewVipCount = await db.vipMembership.count({
      where: {
        userId: { in: allUserIdsForOverview },
        status: { not: "cancelled" },
        endDate: { gte: new Date() },
      },
    });

    // 统计 VIP 会员数（基于当前筛选条件，用于筛选区域）
    const allUserIdsForStats = allUsersForStats.map((u) => u.id);
    const currentVipCount = await db.vipMembership.count({
      where: {
        userId: { in: allUserIdsForStats },
        status: { not: "cancelled" },
        endDate: { gte: new Date() },
      },
    });

    // 基于所有用户的统计（用于顶部概览）
    const overviewStats = {
      total: allUsersForOverview.length,
      active: allUsersForOverview.filter((u) => u.status === "active").length,
      warning: allUsersForOverview.filter((u) => u.status === "warning").length,
      banned: allUsersForOverview.filter((u) => u.status === "banned").length,
      inactive: allUsersForOverview.filter((u) => u.status === "inactive")
        .length,
      vip: overviewVipCount,
      riskLevels: finalRiskLevelStats,
      ...overviewRoleStats,
    };

    // 基于当前筛选条件的统计（用于筛选区域）
    const filterStats = {
      total: allUsersForStats.length,
      active: allUsersForStats.filter((u) => u.status === "active").length,
      warning: allUsersForStats.filter((u) => u.status === "warning").length,
      banned: allUsersForStats.filter((u) => u.status === "banned").length,
      inactive: allUsersForStats.filter((u) => u.status === "inactive").length,
      vip: currentVipCount,
      ...filterRoleStats,
    };

    const stats = {
      ...overviewStats,
      filterStats,
    };

    console.log("API 返回的 stats:", JSON.stringify(stats, null, 2));
    console.log("overviewRoleStats:", overviewRoleStats);
    console.log("filterRoleStats:", filterRoleStats);

    const response = NextResponse.json({
      success: true,
      data: {
        users: formattedUsers,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        stats,
      },
    });

    response.headers.set("Content-Type", "application/json; charset=utf-8");
    return response;
  } catch (error) {
    console.error("获取用户列表失败:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("错误详情:", errorMessage);
    return NextResponse.json(
      { success: false, message: `获取用户列表失败: ${errorMessage}` },
      { status: 500 },
    );
  }
}
