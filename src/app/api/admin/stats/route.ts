import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";
import { getLocalDateParts, getLocalTime } from "@/lib/utils";

// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
async function getDb() {
  const { db } = await import("@/lib/db");
  return db;
}

export async function GET(request: NextRequest) {
  try {
    const db = await getDb();
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    const admin = await db.user.findUnique({
      where: { id: userId },
    });

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    // 从 role 字段读取用户角色
    const adminRoles = [admin.role];
    if (!adminRoles.includes("admin") && !adminRoles.includes("super_admin")) {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);
    const monthParam = searchParams.get("month");
    const timeRangeType = searchParams.get("timeRangeType") || "monthly";
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");

    const {
      year: currentYear,
      month: currentMonth,
      day: currentDay,
    } = getLocalDateParts();

    const isCustomDateRange = !!(startDateParam && endDateParam);

    let targetDate: Date;
    let selectedYear: number;
    let selectedMonthNum: number;
    let startDate: Date;
    let endDate: Date;

    if (isCustomDateRange) {
      startDate = new Date(startDateParam!);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(endDateParam!);
      endDate.setHours(23, 59, 59, 999);

      targetDate = new Date(endDate);
      selectedYear = targetDate.getFullYear();
      selectedMonthNum = targetDate.getMonth() + 1;
    } else if (monthParam) {
      const [year, month] = monthParam.split("-").map(Number);
      targetDate = new Date(year, month - 1, 1);
      selectedYear = year;
      selectedMonthNum = month;

      startDate = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);

      const isCurrentMonth =
        selectedYear === currentYear && selectedMonthNum === currentMonth;
      if (isCurrentMonth) {
        const now = new Date();
        endDate = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          23,
          59,
          59,
          999,
        );
      } else {
        endDate = new Date(
          targetDate.getFullYear(),
          targetDate.getMonth() + 1,
          0,
        );
        endDate.setHours(23, 59, 59, 999);
      }
    } else {
      targetDate = new Date(currentYear, currentMonth - 1, 1);
      selectedYear = currentYear;
      selectedMonthNum = currentMonth;

      startDate = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);

      const now = new Date();
      endDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        23,
        59,
        59,
        999,
      );
    }

    const startOfMonth = startDate;
    const endOfMonth = endDate;

    const lastMonthStart = new Date(
      targetDate.getFullYear(),
      targetDate.getMonth() - 1,
      1,
    );
    const lastMonthEnd = startOfMonth;

    const [
      totalUsers,
      totalCreators,
      totalResources,
      totalPostsAll,
      totalDownloadsAll,
      totalRevenueAll,
      totalBountiesAll,
      monthNewUsers,
      monthNewCreators,
      monthActiveCreators,
      monthResources,
      lastMonthResources,
      monthPosts,
      monthDownloads,
      monthRevenue,
      monthBounties,
      pendingPosts,
      pendingCreatorApplications,
      pendingReports,
      pendingAppeals,
      totalComments,
      totalLikes,
      totalFavorites,
      totalShares,
      currentVipUsers, // 现有VIP用户数
      lastMonthCurrentVipUsers, // 上月现有VIP用户数（暂不可用）
      totalVipOrders, // 历史开通会员数
      monthVipUsers, // 本月开通会员数
    ] = await Promise.all([
      db.user.count(),
      db.user.count({
        where: {
          role: "creator",
        },
      }),
      db.resource.count(),
      db.post.count(),
      db.downloadRecord.count(),
      db.purchase.aggregate({ _sum: { cost: true } }),
      db.post.aggregate({ _sum: { bountyAmount: true } }),
      db.user.count({
        where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
      }),
      db.user.count({
        where: {
          role: "creator",
          createdAt: { gte: startOfMonth, lte: endOfMonth },
        },
      }),
      db.user.count({
        where: {
          role: "creator",
          OR: [
            {
              resources: {
                some: {
                  createdAt: { gte: startOfMonth, lte: endOfMonth },
                },
              },
            },
            {
              posts: {
                some: {
                  createdAt: { gte: startOfMonth, lte: endOfMonth },
                },
              },
            },
          ],
        },
      }),
      db.resource.count({
        where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
      }),
      db.resource.count({
        where: {
          createdAt: {
            gte: new Date(
              targetDate.getFullYear(),
              targetDate.getMonth() - 1,
              1,
            ),
            lt: startOfMonth,
          },
        },
      }),
      db.post.count({
        where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
      }),
      db.downloadRecord.count({
        where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
      }),
      db.purchase.aggregate({
        where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
        _sum: { cost: true },
      }),
      db.post.aggregate({
        where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
        _sum: { bountyAmount: true },
      }),
      db.post.count({
        where: {
          status: "open",
          createdAt: { gte: startOfMonth, lte: endOfMonth },
        },
      }),
      db.creatorApplication.count({
        where: {
          status: "pending",
          createdAt: { gte: startOfMonth, lte: endOfMonth },
        },
      }),
      db.report.count({
        where: {
          status: "pending",
          createdAt: { gte: startOfMonth, lte: endOfMonth },
        },
      }),
      db.appeal.count({
        where: {
          status: "pending",
          createdAt: { gte: startOfMonth, lte: endOfMonth },
        },
      }),
      db.comment.count({
        where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
      }),
      db.resourceLike.count({
        where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
      }),
      db.favorite.count({
        where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
      }),
      Promise.resolve(0),
      // 现有 VIP 用户数（当前拥有 VIP 角色的用户）
      db.user.count({
        where: {
          role: "vip",
        },
      }),
      // 上月现有 VIP 用户数（统计上月月底的 VIP 会员数）
      db.vipMembership.count({
        where: {
          status: { not: "cancelled" },
          endDate: { gte: lastMonthEnd },
        },
      }),
      // 历史开通会员数（统计所有曾经开通会员的去重用户数）
      (async () => {
        const orders = await db.vipOrder.findMany({
          where: { status: { in: ["completed", "paid"] } },
          select: { userId: true },
        });
        const uniqueUserIds = new Set(orders.map((order) => order.userId));
        return uniqueUserIds.size;
      })(),
      // 本月开通会员数（统计本月内新开通的会员数）
      (async () => {
        const orders = await db.vipOrder.findMany({
          where: {
            status: { in: ["completed", "paid"] },
            createdAt: { gte: startOfMonth, lte: endOfMonth },
          },
          select: { userId: true },
        });
        const uniqueUserIds = new Set(orders.map((order) => order.userId));
        return uniqueUserIds.size;
      })(),
    ]);

    const recentActiveUsers = await db.user.count({
      where: {
        userProfile: {
          updatedAt: { gte: startOfMonth, lte: endOfMonth },
        },
      },
    });

    // 获取在日期范围内有活动的用户
    const recentActivities = await db.user.findMany({
      where: {
        OR: [
          {
            resources: {
              some: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
            },
          },
          {
            resourceLikes: {
              some: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
            },
          },
          {
            downloadRecords: {
              some: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
            },
          },
          {
            comments: {
              some: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
            },
          },
          {
            posts: {
              some: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
            },
          },
          {
            createdAt: { gte: startOfMonth, lte: endOfMonth },
          },
        ],
      },
      take: 10,
      include: {
        userProfile: {
          select: { nickname: true, avatar: true, updatedAt: true },
        },
        resources: {
          select: { createdAt: true },
          where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        resourceLikes: {
          select: { createdAt: true },
          where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        downloadRecords: {
          select: { createdAt: true },
          where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        comments: {
          select: { createdAt: true },
          where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        posts: {
          select: { createdAt: true, updatedAt: true },
          where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
          orderBy: { updatedAt: "desc" },
          take: 1,
        },
      },
    });

    recentActivities.forEach((user) => {
      const activityTimes = [];
      if (user.userProfile?.updatedAt) {
        activityTimes.push(user.userProfile.updatedAt);
      }
      if (user.resources && user.resources.length > 0) {
        activityTimes.push(user.resources[0].createdAt);
      }
      if (user.resourceLikes && user.resourceLikes.length > 0) {
        activityTimes.push(user.resourceLikes[0].createdAt);
      }
      if (user.downloadRecords && user.downloadRecords.length > 0) {
        activityTimes.push(user.downloadRecords[0].createdAt);
      }
      if (user.comments && user.comments.length > 0) {
        activityTimes.push(user.comments[0].createdAt);
      }
      if (user.posts && user.posts.length > 0) {
        const postTime = user.posts[0].updatedAt || user.posts[0].createdAt;
        activityTimes.push(postTime);
      }
      activityTimes.push(user.createdAt);

      const lastActiveTime = new Date(
        Math.max(...activityTimes.map((date) => date.getTime())),
      );
      (user as any).lastActiveTime = lastActiveTime;
    });

    recentActivities.sort((a, b) => {
      return (
        ((b as any).lastActiveTime?.getTime() || 0) -
        ((a as any).lastActiveTime?.getTime() || 0)
      );
    });

    recentActivities.splice(5);

    const feed = recentActivities.map((user) => {
      const getRelativeTime = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (minutes < 1) return "刚刚";
        if (minutes < 60) return `${minutes}分钟前`;
        if (hours < 24) return `${hours}小时前`;
        if (days < 7) return `${days}天前`;
        return date.toLocaleDateString("zh-CN");
      };

      const activityDate =
        (user as any).lastActiveTime ||
        user.userProfile?.updatedAt ||
        user.createdAt;

      let action = "活跃于";
      let target = "平台";

      if (user.resources && user.resources.length > 0) {
        action = "发布了";
        target = "资源";
      } else if (user.resourceLikes && user.resourceLikes.length > 0) {
        action = "点赞了";
        target = "资源";
      } else if (user.downloadRecords && user.downloadRecords.length > 0) {
        action = "下载了";
        target = "资源";
      } else if (user.comments && user.comments.length > 0) {
        action = "评论了";
        target = "内容";
      } else if (user.posts && user.posts.length > 0) {
        action = "发布了";
        target = "帖子";
      }

      return {
        id: user.id,
        user: user.userProfile?.nickname || user.username,
        action: action,
        target: target,
        time: getRelativeTime(activityDate),
        avatar: user.userProfile?.avatar,
      };
    });

    // 已在前面定义lastMonthStart和lastMonthEnd

    const [
      monthLikes,
      monthFavorites,
      monthShares,
      lastMonthLikes,
      lastMonthFavorites,
      lastMonthShares,
      lastMonthComments,
    ] = await Promise.all([
      db.resourceLike.count({
        where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
      }),
      db.favorite.count({
        where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
      }),
      Promise.resolve(0),
      db.resourceLike.count({
        where: { createdAt: { gte: lastMonthStart, lt: lastMonthEnd } },
      }),
      db.favorite.count({
        where: { createdAt: { gte: lastMonthStart, lt: lastMonthEnd } },
      }),
      Promise.resolve(0),
      db.comment.count({
        where: { createdAt: { gte: lastMonthStart, lt: lastMonthEnd } },
      }),
    ]);

    const [
      lastMonthRevenue,
      lastMonthCreators,
      lastMonthDownloads,
      lastMonthBounties,
      lastMonthPosts,
      lastMonthActiveCreators,
      lastMonthVipUsers,
    ] = await Promise.all([
      db.purchase.aggregate({
        where: { createdAt: { gte: lastMonthStart, lt: lastMonthEnd } },
        _sum: { cost: true },
      }),
      db.user.count({
        where: {
          role: "creator",
          createdAt: { gte: lastMonthStart, lt: lastMonthEnd },
        },
      }),
      db.downloadRecord.count({
        where: { createdAt: { gte: lastMonthStart, lt: lastMonthEnd } },
      }),
      db.post.aggregate({
        where: { createdAt: { gte: lastMonthStart, lt: lastMonthEnd } },
        _sum: { bountyAmount: true },
      }),
      db.post.count({
        where: { createdAt: { gte: lastMonthStart, lt: lastMonthEnd } },
      }),
      db.user.count({
        where: {
          role: "creator",
          OR: [
            {
              resources: {
                some: {
                  createdAt: { gte: lastMonthStart, lt: lastMonthEnd },
                },
              },
            },
            {
              posts: {
                some: {
                  createdAt: { gte: lastMonthStart, lt: lastMonthEnd },
                },
              },
            },
          ],
        },
      }),
      db.user.count({
        where: {
          role: "vip",
          createdAt: { gte: lastMonthStart, lt: lastMonthEnd },
        },
      }),
    ]);

    const calculateTrend = (current: number, last: number) => {
      if (last === 0) return current > 0 ? "+100.0%" : "0.0%";
      const trend = ((current - last) / last) * 100;
      return trend >= 0 ? `+${trend.toFixed(1)}%` : `${trend.toFixed(1)}%`;
    };

    const revenueTrendValue = calculateTrend(
      monthRevenue._sum.cost || 0,
      lastMonthRevenue._sum.cost || 0,
    );
    const creatorsTrendValue = calculateTrend(
      monthActiveCreators,
      lastMonthActiveCreators,
    );
    const bountiesTrendValue = calculateTrend(
      Number(monthBounties._sum.bountyAmount || 0),
      Number(lastMonthBounties._sum.bountyAmount || 0),
    );
    const downloadsTrendValue = calculateTrend(
      monthDownloads,
      lastMonthDownloads,
    );
    const resourcesTrendValue = calculateTrend(
      monthResources,
      lastMonthResources,
    );
    const commentsTrendValue = calculateTrend(totalComments, lastMonthComments);
    const likesTrendValue = calculateTrend(monthLikes, lastMonthLikes);
    const favoritesTrendValue = calculateTrend(
      monthFavorites,
      lastMonthFavorites,
    );
    const sharesTrendValue = calculateTrend(monthShares, lastMonthShares);
    const featuredContentTrendValue = calculateTrend(
      monthResources,
      lastMonthResources,
    );
    const postsTrendValue = calculateTrend(
      monthPosts + monthResources,
      lastMonthPosts + lastMonthResources,
    );

    // 计算VIP趋势
    const vipTrendValue = calculateTrend(
      currentVipUsers,
      lastMonthCurrentVipUsers,
    );

    let revenueTrend: any[] = [];

    if (timeRangeType === "monthly") {
      for (let i = 5; i >= 0; i--) {
        const monthStart = new Date(
          targetDate.getFullYear(),
          targetDate.getMonth() - i,
          1,
        );
        const monthEnd = new Date(
          targetDate.getFullYear(),
          targetDate.getMonth() - i + 1,
          0,
        );
        const monthRevenue = await db.purchase.aggregate({
          where: {
            createdAt: { gte: monthStart, lt: monthEnd },
          },
          _sum: { cost: true },
        });
        revenueTrend.push({
          period: `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, "0")}`,
          label: `${monthStart.getMonth() + 1}月`,
          value: monthRevenue._sum.cost || 0,
        });
      }
    } else if (timeRangeType === "quarterly") {
      for (let i = 3; i >= 0; i--) {
        const currentQuarter =
          Math.floor((targetDate.getMonth() - i * 3) / 3) + 1;
        const currentQuarterYear =
          targetDate.getFullYear() +
          Math.floor((targetDate.getMonth() - i * 3) / 12);
        const quarterMonth = (currentQuarter - 1) * 3;

        const quarterStart = new Date(currentQuarterYear, quarterMonth, 1);
        const quarterEnd = new Date(currentQuarterYear, quarterMonth + 3, 0);

        const quarterRevenue = await db.purchase.aggregate({
          where: {
            createdAt: { gte: quarterStart, lt: quarterEnd },
          },
          _sum: { cost: true },
        });

        revenueTrend.push({
          period: `${currentQuarterYear}Q${currentQuarter}`,
          label: `${currentQuarterYear}Q${currentQuarter}`,
          value: quarterRevenue._sum.cost || 0,
        });
      }
    } else if (timeRangeType === "yearly") {
      for (let i = 4; i >= 0; i--) {
        const yearStart = new Date(targetDate.getFullYear() - i, 0, 1);
        const yearEnd = new Date(targetDate.getFullYear() - i, 11, 31);

        const yearRevenue = await db.purchase.aggregate({
          where: {
            createdAt: { gte: yearStart, lt: yearEnd },
          },
          _sum: { cost: true },
        });

        revenueTrend.push({
          period: `${yearStart.getFullYear()}`,
          label: `${yearStart.getFullYear()}年`,
          value: yearRevenue._sum.cost || 0,
        });
      }
    }

    console.log("开始统计用户分布数据");

    // 获取所有用户及其角色
    const allUsers = await db.user.findMany({
      include: {
        userProfile: true,
      },
    });

    // 统计用户分布（去重，每个用户只统计一次，按角色优先级）
    const countUsers = (users: any[], timeFilter: boolean = false) => {
      const userMap = new Map();

      users.forEach((user) => {
        // 时间过滤
        if (timeFilter) {
          const userCreatedAt = new Date(user.createdAt);
          if (userCreatedAt < startOfMonth || userCreatedAt >= endOfMonth) {
            return;
          }
        }

        // 按角色优先级判断用户类型
        let userType = "普通用户";
        const role = user.role;

        if (role === "super_admin") {
          userType = "超级管理员";
        } else if (role === "admin") {
          userType = "管理员";
        } else if (role === "vip") {
          userType = "VIP";
        } else if (role === "creator") {
          userType = "创作者";
        }

        userMap.set(user.id, {
          type: userType,
          ageRange: user.userProfile?.ageRange || "未知",
          gender:
            user.userProfile?.gender === 1
              ? "男"
              : user.userProfile?.gender === 2
                ? "女"
                : "保密",
        });
      });

      // 统计各类型用户数量
      const counts: Record<string, number> = {
        普通用户: 0,
        创作者: 0,
        VIP: 0,
        管理员: 0,
        超级管理员: 0,
      };

      // 统计年龄段分布
      const ageRangeCounts: Record<string, number> = {};
      // 统计性别分布
      const genderCounts: Record<string, number> = {
        男: 0,
        女: 0,
        保密: 0,
      };

      userMap.forEach((userInfo) => {
        counts[userInfo.type]++;

        // 统计年龄段
        if (!ageRangeCounts[userInfo.ageRange]) {
          ageRangeCounts[userInfo.ageRange] = 0;
        }
        ageRangeCounts[userInfo.ageRange]++;

        // 统计性别
        genderCounts[userInfo.gender]++;
      });

      return { counts, ageRangeCounts, genderCounts };
    };

    // 本月用户分布
    const monthDistribution = countUsers(allUsers, true);
    const monthCounts = monthDistribution.counts;
    const monthAgeRangeCounts = monthDistribution.ageRangeCounts;
    const monthGenderCounts = monthDistribution.genderCounts;
    const normalUsers = monthCounts["普通用户"];
    const creatorUsers = monthCounts["创作者"];
    const vipUsers = monthCounts["VIP"];
    const adminUsers = monthCounts["管理员"];
    const superAdminUsers = monthCounts["超级管理员"];

    // 总用户分布
    const totalDistribution = countUsers(allUsers, false);
    const totalCounts = totalDistribution.counts;
    const totalAgeRangeCounts = totalDistribution.ageRangeCounts;
    const totalGenderCounts = totalDistribution.genderCounts;
    const totalNormalUsers = totalCounts["普通用户"];
    const totalCreatorsCount = totalCounts["创作者"];
    // 统计 VIP 会员数（从 vip_membership 表查询有效的会员）
    const [currentVipMembers, lastMonthVipMembers] = await Promise.all([
      // 当前有效的 VIP 会员数
      db.vipMembership.count({
        where: {
          status: { not: "cancelled" },
          endDate: { gte: new Date() },
        },
      }),
      // 上月有效的 VIP 会员数
      db.vipMembership.count({
        where: {
          status: { not: "cancelled" },
          startDate: { lt: lastMonthEnd },
          endDate: { gte: lastMonthStart },
        },
      }),
    ]);

    console.log("=== VIP 会员统计调试 ===");
    console.log("当前时间:", new Date().toISOString());
    console.log("当前有效的 VIP 会员数:", currentVipMembers);
    console.log("上月有效的 VIP 会员数:", lastMonthVipMembers);

    const totalAdminUsers = totalCounts["管理员"];
    const totalSuperAdminUsers = totalCounts["超级管理员"];

    console.log(
      `本月用户分布: 普通用户 ${normalUsers}, 管理员 ${adminUsers}, 超级管理员 ${superAdminUsers}, 创作者 ${creatorUsers}, VIP ${vipUsers}`,
    );

    console.log(
      `总用户分布：普通用户 ${totalNormalUsers}, 管理员 ${totalAdminUsers}, 超级管理员 ${totalSuperAdminUsers}, 创作者 ${totalCreatorsCount}`,
    );

    // 用户分布（按角色统计，VIP 不是角色，不在此统计）
    const userDistribution = [
      { name: "普通用户", value: normalUsers, color: "#6366f1" },
      { name: "创作者", value: creatorUsers, color: "#8b5cf6" },
      { name: "管理员", value: adminUsers, color: "#f59e0b" },
      { name: "超级管理员", value: superAdminUsers, color: "#ef4444" },
    ];

    const totalUserDistribution = [
      { name: "普通用户", value: totalNormalUsers, color: "#6366f1" },
      { name: "创作者", value: totalCreatorsCount, color: "#8b5cf6" },
      { name: "管理员", value: totalAdminUsers, color: "#f59e0b" },
      { name: "超级管理员", value: totalSuperAdminUsers, color: "#ef4444" },
    ];

    // 年龄段分布数据
    const ageRangeDistribution = Object.entries(totalAgeRangeCounts).map(
      ([name, value]) => ({
        name,
        value,
        color: "#6366f1",
      }),
    );

    // 性别分布数据
    const genderDistribution = Object.entries(totalGenderCounts).map(
      ([name, value]) => ({
        name,
        value,
        color:
          name === "男" ? "#3b82f6" : name === "女" ? "#ec4899" : "#94a3b8",
      }),
    );

    // 判断各个模块是否有数据
    const hasRevenueData = Number(monthRevenue._sum.cost || 0) > 0;
    const hasCreatorsData = monthNewCreators > 0;
    const hasBountiesData = Number(monthBounties._sum.bountyAmount || 0) > 0;
    const hasDownloadsData = monthDownloads > 0;
    const hasPostsData = monthPosts + monthResources > 0;
    const hasCommentsData = totalComments > 0;

    // 判断本月整体是否有数据
    const hasMonthData =
      hasRevenueData ||
      hasCreatorsData ||
      monthActiveCreators > 0 ||
      monthVipUsers > 0 ||
      hasBountiesData ||
      hasDownloadsData ||
      hasPostsData ||
      hasCommentsData;

    // 判断业务概览各模块是否有数据
    const hasBusinessRevenueData = Number(monthRevenue._sum.cost || 0) > 0;
    const hasBusinessCreatorsData = monthActiveCreators > 0;
    const hasBusinessDownloadsData = monthDownloads > 0;
    const hasBusinessResourcesData = monthResources > 0;

    // 获取选择的月份名称
    const selectedMonthName = `${selectedYear}年${selectedMonthNum}月`;

    return NextResponse.json({
      success: true,
      data: {
        hasMonthData,
        hasRevenueData,
        hasCreatorsData,
        hasBountiesData,
        hasDownloadsData,
        hasPostsData,
        hasCommentsData,
        hasBusinessRevenueData,
        hasBusinessCreatorsData,
        hasBusinessDownloadsData,
        hasBusinessResourcesData,
        selectedMonth: selectedMonthName,
        kpi: [
          {
            id: "revenue",
            title: "本月总营收",
            value: (monthRevenue._sum.cost || 0).toFixed(2),
            unit: "积分(PT)",
            trend: revenueTrendValue,
            isUp: revenueTrendValue.includes("+"),
            icon: "Coins",
            color: "text-indigo-600",
            bgColor: "bg-indigo-50",
          },
          {
            id: "creators",
            title: "新增创作者",
            value: monthNewCreators.toString(),
            unit: "人",
            subValue: totalCreators.toString(),
            subLabel: "累计",
            trend: creatorsTrendValue,
            isUp: creatorsTrendValue.includes("+"),
            icon: "Users",
            color: "text-blue-600",
            bgColor: "bg-blue-50",
          },
          {
            id: "vips",
            title: "开通会员数",
            value: monthVipUsers.toString(),
            unit: "人",
            subValue: totalVipOrders.toString(),
            subLabel: "历史开通",
            trend: vipTrendValue,
            isUp: vipTrendValue.includes("+"),
            icon: "Award",
            color: "text-rose-500",
            bgColor: "bg-rose-50",
            tooltip: "本月开通会员数 / 历史开通会员数",
          },
          {
            id: "posts",
            title: "内容发布量",
            value: (monthPosts + monthResources).toString(),
            unit: "篇",
            trend: postsTrendValue,
            isUp: postsTrendValue.includes("+"),
            icon: "FileText",
            color: "text-purple-600",
            bgColor: "bg-purple-50",
          },
          {
            id: "downloads",
            title: "干货总下载",
            value: monthDownloads.toString(),
            unit: "次",
            trend: downloadsTrendValue,
            isUp: downloadsTrendValue.includes("+"),
            icon: "DownloadCloud",
            color: "text-emerald-600",
            bgColor: "bg-emerald-50",
          },
          {
            id: "bounties",
            title: "流转悬赏金",
            value: (monthBounties._sum.bountyAmount || 0).toString(),
            unit: "积分(PT)",
            trend: bountiesTrendValue,
            isUp: bountiesTrendValue.includes("+"),
            icon: "Gift",
            color: "text-amber-500",
            bgColor: "bg-amber-50",
          },
        ],
        alerts: [
          ...(pendingCreatorApplications > 0
            ? [
                {
                  id: 1,
                  title: "创作者申请待审核",
                  count: pendingCreatorApplications,
                  amount: null,
                  type: "warning",
                  time: "刚刚",
                },
              ]
            : []),
          ...(pendingPosts > 0
            ? [
                {
                  id: 2,
                  title: "内容审核待处理",
                  count: pendingPosts,
                  amount: null,
                  type: "info",
                  time: "刚刚",
                },
              ]
            : []),
          ...(pendingReports > 0
            ? [
                {
                  id: 3,
                  title: "举报内容待处理",
                  count: pendingReports,
                  amount: null,
                  type: "danger",
                  time: "刚刚",
                },
              ]
            : []),
          ...(pendingAppeals > 0
            ? [
                {
                  id: 4,
                  title: "申诉内容待处理",
                  count: pendingAppeals,
                  amount: null,
                  type: "warning",
                  time: "刚刚",
                },
              ]
            : []),
        ].filter(Boolean),
        feed,
        businessOverview: {
          // 累计数据
          revenue: totalRevenueAll._sum.cost || 0,
          creators: totalCreators,
          downloads: totalDownloadsAll,
          resources: totalResources,
          posts: totalPostsAll,
          vipMembers: currentVipMembers,
          trends: {
            revenue: calculateTrend(
              Number(totalRevenueAll._sum.cost || 0),
              Number(lastMonthRevenue._sum.cost || 0),
            ),
            creators: calculateTrend(totalCreators, lastMonthCreators),
            downloads: calculateTrend(totalDownloadsAll, lastMonthDownloads),
            resources: calculateTrend(totalResources, lastMonthResources),
            vipMembers: calculateTrend(currentVipMembers, lastMonthVipMembers),
          },
        },
        stats: {
          totalUsers,
          totalCreators,
          activeUsers: recentActiveUsers,
          totalResources,
          totalPosts: totalPostsAll,
          totalDownloads: totalDownloadsAll,
          monthRevenue: monthRevenue._sum.cost || 0,
        },
        revenueTrend,
        userDistribution,
        totalUserDistribution,
        ageRangeDistribution,
        genderDistribution,
        totalUsersCount:
          totalNormalUsers +
          totalCreatorsCount +
          totalAdminUsers +
          totalSuperAdminUsers,
        monthUsersCount:
          normalUsers + creatorUsers + adminUsers + superAdminUsers,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          "获取统计数据失败: " +
          (error instanceof Error ? error.message : String(error)) +
          " | 堆栈: " +
          (error instanceof Error ? error.stack : ""),
      },
      { status: 500 },
    );
  }
}
