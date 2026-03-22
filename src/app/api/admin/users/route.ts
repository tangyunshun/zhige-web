import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";

function getRoleName(role: string): string {
  const roleMap: Record<string, string> = {
    user: "普通用户",
    vip: "VIP会员",
    creator: "创作者",
    admin: "管理员",
    super_admin: "超级管理员",
  };
  return roleMap[role] || role;
}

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
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.USER.LIST,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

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
    const riskLevel = searchParams.get("riskLevel") || "";
    const minLevel = parseInt(searchParams.get("minLevel") || "0");
    const maxLevel = parseInt(searchParams.get("maxLevel") || "0");
    const minPoints = parseInt(searchParams.get("minPoints") || "0");
    const maxPoints = parseInt(searchParams.get("maxPoints") || "0");
    const startJoinedDate = searchParams.get("startJoinedDate") || "";
    const endJoinedDate = searchParams.get("endJoinedDate") || "";
    const startLastActiveDate = searchParams.get("startLastActiveDate") || "";
    const endLastActiveDate = searchParams.get("endLastActiveDate") || "";
    const sortBy = searchParams.get("sortBy") || "joined";

    // 首先获取所有启用的角色
    const activeRoles = await db.roleConfig.findMany({
      where: { isActive: true },
      select: { roleId: true, name: true, id: true },
    });
    const activeRoleIds = activeRoles.map((r) => r.roleId);
    // 创建角色ID到名称的映射
    const roleNameMap: Record<string, string> = {};
    // 创建角色ID到优先级的映射（ID越小，优先级越高）
    const rolePriorityMap: Record<string, number> = {};
    activeRoles.forEach((r) => {
      roleNameMap[r.roleId] = r.name;
      rolePriorityMap[r.roleId] = r.id;
    });
    console.log("API - 启用的角色:", activeRoleIds);
    console.log("API - 角色名称映射:", roleNameMap);
    console.log("API - 角色优先级映射:", rolePriorityMap);

    // 构建查询条件
    const where: any = {};

    const conditions: any[] = [];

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
    }

    if (role) {
      if (role === "user") {
        // 普通用户：没有启用的角色记录，或者只有user角色是启用的
        conditions.push({
          AND: [
            {
              OR: [
                { userRoles: { none: {} } }, // 没有角色记录
                {
                  userRoles: {
                    some: {
                      roleId: "user",
                    },
                  },
                },
              ],
            },
            // 排除有其他启用角色的用户
            {
              userRoles: {
                none: {
                  roleId: {
                    in: activeRoleIds.filter((id) => id !== "user"),
                  },
                },
              },
            },
          ],
        });
      } else {
        // 其他角色：必须有对应的启用角色记录
        if (activeRoleIds.includes(role)) {
          conditions.push({
            userRoles: {
              some: {
                roleId: role,
              },
            },
          });
        } else {
          // 如果筛选的角色不在启用列表中，返回空结果
          conditions.push({
            userRoles: {
              some: {
                roleId: "__nonexistent_role__",
              },
            },
          });
        }
      }
    }

    if (status) {
      if (status === "banned") {
        conditions.push({ status: "banned" });
      } else if (status === "active") {
        conditions.push({ status: "active" });
      } else if (status === "warning") {
        conditions.push({ status: "warning" });
      } else if (status === "inactive") {
        conditions.push({ status: "inactive" });
      }
    }

    // 风险等级筛选
    if (riskLevel) {
      if (riskLevel === "low") {
        // 低风险：包含riskScore.level为low或没有riskScore记录的用户
        conditions.push({
          OR: [
            { riskScore: { level: "low" } },
            { riskScore: null }, // 没有riskScore记录的用户默认为低风险
          ],
        });
      } else {
        // 其他风险等级：必须有对应的riskScore记录
        conditions.push({
          riskScore: {
            level: riskLevel,
          },
        });
      }
    }

    // 等级范围筛选
    if (minLevel > 0 || maxLevel > 0) {
      const levelCondition: any = {};
      if (minLevel > 0) {
        levelCondition.gte = minLevel;
      }
      if (maxLevel > 0) {
        levelCondition.lte = maxLevel;
      }
      conditions.push({
        userProfile: {
          level: levelCondition,
        },
      });
    }

    // 积分范围筛选
    if (minPoints > 0 || maxPoints > 0) {
      const pointsCondition: any = {};
      if (minPoints > 0) {
        pointsCondition.gte = minPoints;
      }
      if (maxPoints > 0) {
        pointsCondition.lte = maxPoints;
      }
      conditions.push({
        userProfile: {
          points: pointsCondition,
        },
      });
    }

    // 注册日期范围筛选
    if (startJoinedDate || endJoinedDate) {
      const createdAtCondition: any = {};
      if (startJoinedDate) {
        createdAtCondition.gte = new Date(startJoinedDate);
      }
      if (endJoinedDate) {
        createdAtCondition.lte = new Date(endJoinedDate + "T23:59:59");
      }
      conditions.push({
        createdAt: createdAtCondition,
      });
    }

    // 最后活跃日期范围筛选
    if (startLastActiveDate || endLastActiveDate) {
      const updatedAtCondition: any = {};
      if (startLastActiveDate) {
        updatedAtCondition.gte = new Date(startLastActiveDate);
      }
      if (endLastActiveDate) {
        updatedAtCondition.lte = new Date(endLastActiveDate + "T23:59:59");
      }
      conditions.push({
        userProfile: {
          updatedAt: updatedAtCondition,
        },
      });
    }

    if (conditions.length > 0) {
      where.AND = conditions;
    }

    // 获取用户列表
    console.log("API - where条件:", where);
    console.log("API - sortBy:", sortBy);
    console.log("API - getOrderBy(sortBy):", getOrderBy(sortBy));
    console.log("API - page:", page);
    console.log("API - limit:", limit);

    const users = await db.user.findMany({
      where,
      include: {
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
          },
        },
        userRoles: {
          select: {
            roleId: true,
          },
        },
        riskScore: {
          select: {
            score: true,
            level: true,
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
    console.log("API - users:", users);

    const total = await db.user.count({ where });
    console.log("API - total:", total);

    // 格式化数据
    console.log("API - 开始格式化数据...");
    const formattedUsers = users.map((user) => {
      console.log("API - user.id:", user.id, "user.username:", user.username);
      console.log("API - user.userRoles:", user.userRoles);
      // 从 userRoles 中获取用户角色（已经只包含启用的角色）
      // 使用数据库查询的优先级来选择角色（ID越小，优先级越高）
      let userRole = "user";
      if (user.userRoles && user.userRoles.length > 0) {
        const roleIds = user.userRoles.map((ur) => ur.roleId);
        console.log("API - roleIds:", roleIds);

        // 根据优先级选择角色（ID越小，优先级越高）
        let highestPriorityRole = roleIds[0];
        let highestPriority = rolePriorityMap[roleIds[0]] || Infinity;

        for (const roleId of roleIds) {
          const priority = rolePriorityMap[roleId] || Infinity;
          if (priority < highestPriority) {
            highestPriority = priority;
            highestPriorityRole = roleId;
          }
        }

        userRole = highestPriorityRole;
      }
      console.log("API - userRole:", userRole);
      // 计算用户在线状态
      const lastActiveTime =
        user.loginDevices[0]?.lastActive ||
        user.userProfile?.updatedAt ||
        user.createdAt;
      const now = new Date();
      const timeDiff = now.getTime() - new Date(lastActiveTime).getTime();
      // 延长在线状态的判断时间，从30分钟改为2小时
      const twoHours = 2 * 60 * 60 * 1000;
      const isOnline = timeDiff < twoHours;

      return {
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
        tags: user.userProfile?.tags ? user.userProfile.tags.split(",") : [],
        lastActive: lastActiveTime,
        isOnline: isOnline,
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
    });
    console.log("API - formattedUsers.length:", formattedUsers.length);
    console.log("API - formattedUsers:", formattedUsers);

    // 计算统计数据（基于所有用户，不受筛选条件影响）
    console.log("开始计算统计数据...");

    // 获取所有用户及其角色，用于统计（只包含启用的角色）
    const allUsersForStats = await db.user.findMany({
      select: {
        id: true,
        status: true,
        userRoles: {
          select: {
            roleId: true,
          },
          where: {
            role: {
              isActive: true,
            },
          },
        },
        riskScore: {
          select: {
            level: true,
          },
        },
      },
    });

    // 首先获取所有启用的角色
    const enabledRoles = await db.roleConfig.findMany({
      where: { isActive: true },
      select: { roleId: true },
    });
    const enabledRoleIds = enabledRoles.map((r) => r.roleId);

    // 基于启用的角色计算统计数据
    const roleStats: Record<string, number> = {};

    // 初始化所有启用角色的统计数据
    enabledRoleIds.forEach((roleId) => {
      roleStats[roleId] = 0;
    });

    // 计算每个角色的用户数
    allUsersForStats.forEach((user) => {
      if (user.userRoles && user.userRoles.length > 0) {
        // 对于有多个角色的用户，按照优先级统计
        const roleIds = user.userRoles.map((ur) => ur.roleId);
        if (roleIds.includes("super_admin")) {
          roleStats["super_admin"]++;
        } else if (roleIds.includes("admin")) {
          roleStats["admin"]++;
        } else if (roleIds.includes("creator")) {
          roleStats["creator"]++;
        } else if (roleIds.includes("vip")) {
          roleStats["vip"]++;
        } else if (roleIds.length > 0) {
          // 对于其他角色，统计第一个角色
          roleStats[roleIds[0]]++;
        } else {
          // 没有角色的用户归为普通用户
          if (roleStats["user"] !== undefined) {
            roleStats["user"]++;
          }
        }
      } else {
        // 没有角色的用户归为普通用户
        if (roleStats["user"] !== undefined) {
          roleStats["user"]++;
        }
      }
    });

    const stats = {
      total: allUsersForStats.length,
      active: allUsersForStats.filter((u) => u.status === "active").length,
      warning: allUsersForStats.filter((u) => u.status === "warning").length,
      banned: allUsersForStats.filter((u) => u.status === "banned").length,
      ...roleStats,
      riskLevels: {
        low: allUsersForStats.filter(
          (u) => !u.riskScore || u.riskScore.level === "low",
        ).length,
        medium: allUsersForStats.filter((u) => u.riskScore?.level === "medium")
          .length,
        high: allUsersForStats.filter((u) => u.riskScore?.level === "high")
          .length,
        critical: allUsersForStats.filter(
          (u) => u.riskScore?.level === "critical",
        ).length,
      },
    };
    console.log("统计数据:", stats);

    return NextResponse.json({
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
  } catch (error) {
    console.error("获取用户列表失败:", error);
    // 更详细的错误信息
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("错误详情:", errorMessage);
    return NextResponse.json(
      { success: false, message: `获取用户列表失败: ${errorMessage}` },
      { status: 500 },
    );
  }
}
