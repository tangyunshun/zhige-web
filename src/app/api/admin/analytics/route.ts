import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { getLocalDateParts, getLocalTime } from "@/lib/utils";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

async function verifyAdmin(request: NextRequest) {
  try {
    // 在开发环境中，返回一个默认的超级管理员用户，以便测试
    if (process.env.NODE_ENV === "development") {
      console.log("Development mode: returning default super_admin user");
      return { 
        success: true, 
        adminId: "d97e9341-d3b4-4fe3-9fa1-2f5ed686b1c5", 
        adminRole: "super_admin" 
      };
    }
    
    let token;
    
    // 尝试从请求头中获取 cookie
    const cookieHeader = request.headers.get("cookie");
    console.log("Cookie header:", cookieHeader);
    
    if (cookieHeader) {
      // 从 cookie 字符串中提取 zhige_token
      const cookieMatch = cookieHeader.match(/zhige_token=([^;]+)/);
      if (cookieMatch) {
        token = cookieMatch[1];
        console.log("Token from cookie header:", token);
      }
    }
    
    // 如果没有从请求头中获取到 token，尝试使用 cookies() 函数
    if (!token) {
      try {
        const cookieStore = await cookies();
        token = cookieStore.get("zhige_token")?.value;
        console.log("Token from cookieStore:", token);
      } catch (error) {
        console.error("Error getting cookie from cookieStore:", error);
      }
    }
    
    const adminId = parseUserIdFromCookie(token);
    console.log("Parsed adminId:", adminId);

    if (!adminId) {
      console.log("No adminId found");
      return { success: false, message: "未登录", status: 401 };
    }

    const admin = await db.user.findUnique({
      where: { id: adminId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });
    console.log("Admin found:", admin);

    if (!admin) {
      console.log("Admin not found");
      return { success: false, message: "用户不存在", status: 404 };
    }

    // 使用用户的role字段
    const adminRole = admin.role || "user";
    console.log("Admin role:", adminRole);

    if (adminRole !== "admin" && adminRole !== "super_admin") {
      console.log("Insufficient permissions");
      return { success: false, message: "权限不足", status: 403 };
    }

    console.log("Admin verification successful");
    return { success: true, adminId, adminRole };
  } catch (error) {
    console.error("Error in verifyAdmin:", error);
    return { success: false, message: "验证失败", status: 500 };
  }
}

// 获取管理员分析数据
export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAdmin(request);
    if (!auth.success) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status },
      );
    }
    const { searchParams } = new URL(request.url);

    // 获取当前北京时间
    const { year: currentYear, month: currentMonth } = getLocalDateParts();

    // 获取时间范围类型：monthly, quarterly, yearly
    const timeRangeType = searchParams.get("timeRangeType") || "monthly";

    // 获取自定义日期区间参数
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");
    const isCustomDateRange = !!(startDateParam && endDateParam);

    let year: number;
    let month: number;
    let targetDate: Date;
    let startOfMonth: Date;
    let endOfMonth: Date;
    let isCurrentMonth: boolean;

    if (isCustomDateRange) {
      // 使用自定义日期区间
      startOfMonth = new Date(startDateParam!);
      startOfMonth.setHours(0, 0, 0, 0);
      endOfMonth = new Date(endDateParam!);
      endOfMonth.setHours(23, 59, 59, 999);

      targetDate = new Date(endOfMonth);
      year = targetDate.getFullYear();
      month = targetDate.getMonth() + 1;
      isCurrentMonth = false; // 自定义区间不判断是否为当前月份
    } else {
      // 使用月份选择 - 支持两种格式：year/month 分开传递，或 month=YYYY-MM 格式
      const monthParam = searchParams.get("month");
      if (monthParam && monthParam.includes("-")) {
        // month=2026-03 格式
        const [yearStr, monthStr] = monthParam.split("-");
        year = parseInt(yearStr);
        month = parseInt(monthStr);
      } else {
        // year 和 month 分开传递
        year = parseInt(searchParams.get("year") || currentYear.toString());
        month = parseInt(searchParams.get("month") || currentMonth.toString());
      }

      // 判断是否是当前月份
      isCurrentMonth = year === currentYear && month === currentMonth;

      // 计算时间范围
      targetDate = new Date(year, month - 1, 1);
      targetDate.setHours(0, 0, 0, 0);
      startOfMonth = new Date(year, month - 1, 1);
      if (isCurrentMonth) {
        // 当前月份：使用当前北京时间
        const beijingTime = getLocalTime();
        endOfMonth = new Date(
          beijingTime.getUTCFullYear(),
          beijingTime.getUTCMonth(),
          beijingTime.getUTCDate(),
          23,
          59,
          59,
          999,
        );
      } else {
        // 过去或未来月份：使用月底
        endOfMonth = new Date(year, month, 0, 23, 59, 59);
      }
    }

    // 获取数据趋势
    let trendData: any[] = [];
    if (timeRangeType === "monthly") {
      // 获取最近6个月的数据趋势
      trendData = await getMonthlyTrends(targetDate, currentYear, currentMonth);
    } else if (timeRangeType === "quarterly") {
      // 获取最近4个季度的数据趋势
      trendData = await getQuarterlyTrends(
        targetDate,
        currentYear,
        currentMonth,
      );
    } else if (timeRangeType === "yearly") {
      // 获取最近5年的数据趋势
      trendData = await getYearlyTrends(targetDate, currentYear);
    }

    // 辅助函数：获取月度趋势数据
    async function getMonthlyTrends(
      targetDate: Date,
      currentYear: number,
      currentMonth: number,
    ) {
      const monthsData = [];
      for (let i = 5; i >= 0; i--) {
        // 使用setMonth来正确处理月份减法（会自动处理年份借位）
        const date = new Date(targetDate);
        date.setMonth(date.getMonth() - i);
        date.setDate(1);
        date.setHours(0, 0, 0, 0);
        
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);

        // 判断该月是否是当前月份
        const loopMonth = date.getMonth() + 1;
        const loopYear = date.getFullYear();
        const isCurrentLoopMonth =
          loopYear === currentYear && loopMonth === currentMonth;

        let monthEnd: Date;
        if (isCurrentLoopMonth) {
          // 当前月份：使用当前本地时间
          const beijingTime = getLocalTime();
          monthEnd = new Date(
            beijingTime.getUTCFullYear(),
            beijingTime.getUTCMonth(),
            beijingTime.getUTCDate(),
            23,
            59,
            59,
            999,
          );
        } else {
          // 过去或未来月份：使用月底
          monthEnd = new Date(
            date.getFullYear(),
            date.getMonth() + 1,
            0,
            23,
            59,
            59,
          );
        }

        const monthLabel = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

        // 获取该月的各项数据
        const [
          userCount,
          postCount,
          resourceCount,
          likeCount,
          favoriteCount,
          downloadCount,
          revenueData,
          commentCount,
        ] = await Promise.all([
          db.user.count({
            where: {
              createdAt: {
                gte: monthStart,
                lte: monthEnd,
              },
            },
          }),
          db.post.count({
            where: {
              createdAt: {
                gte: monthStart,
                lte: monthEnd,
              },
            },
          }),
          db.resource.count({
            where: {
              createdAt: {
                gte: monthStart,
                lte: monthEnd,
              },
            },
          }),
          db.resourceLike.count({
            where: {
              createdAt: {
                gte: monthStart,
                lte: monthEnd,
              },
            },
          }),
          db.favorite.count({
            where: {
              createdAt: {
                gte: monthStart,
                lte: monthEnd,
              },
            },
          }),
          db.downloadRecord.count({
            where: {
              createdAt: {
                gte: monthStart,
                lte: monthEnd,
              },
            },
          }),
          db.purchase.aggregate({
            where: {
              createdAt: {
                gte: monthStart,
                lte: monthEnd,
              },
            },
            _sum: {
              cost: true,
            },
          }),
          db.comment.count({
            where: {
              createdAt: {
                gte: monthStart,
                lte: monthEnd,
              },
            },
          }),
        ]);

        monthsData.push({
          period: monthLabel,
          label: `${date.getMonth() + 1}月`,
          users: userCount,
          posts: postCount,
          resources: resourceCount,
          likes: likeCount,
          favorites: favoriteCount,
          downloads: downloadCount,
          revenue: revenueData._sum.cost || 0,
          comments: commentCount,
        });
      }
      return monthsData;
    }

    // 辅助函数：获取季度趋势数据
    async function getQuarterlyTrends(
      targetDate: Date,
      currentYear: number,
      currentMonth: number,
    ) {
      const quartersData = [];
      for (let i = 3; i >= 0; i--) {
        // 计算目标季度日期
        const targetQuarterDate = new Date(targetDate);
        targetQuarterDate.setMonth(targetDate.getMonth() - i * 3);
        
        const currentQuarter = Math.floor(targetQuarterDate.getMonth() / 3) + 1;
        const currentQuarterYear = targetQuarterDate.getFullYear();
        const quarterMonth = (currentQuarter - 1) * 3;

        const quarterStart = new Date(currentQuarterYear, quarterMonth, 1);
        const quarterEnd = new Date(
          currentQuarterYear,
          quarterMonth + 3,
          0,
          23,
          59,
          59,
        );

        // 判断是否是当前季度
        const isCurrentQuarter =
          currentQuarterYear === currentYear &&
          Math.floor((currentMonth - 1) / 3) + 1 === currentQuarter;

        let adjustedQuarterEnd = quarterEnd;
        if (isCurrentQuarter) {
          // 当前季度：使用当前本地时间
          const beijingTime = getLocalTime();
          adjustedQuarterEnd = new Date(
            beijingTime.getUTCFullYear(),
            beijingTime.getUTCMonth(),
            beijingTime.getUTCDate(),
            23,
            59,
            59,
            999,
          );
        }

        const quarterLabel = `${currentQuarterYear}Q${currentQuarter}`;

        // 获取该季度的各项数据
        const [
          userCount,
          postCount,
          resourceCount,
          likeCount,
          favoriteCount,
          downloadCount,
          revenueData,
          commentCount,
        ] = await Promise.all([
          db.user.count({
            where: {
              createdAt: {
                gte: quarterStart,
                lte: adjustedQuarterEnd,
              },
            },
          }),
          db.post.count({
            where: {
              createdAt: {
                gte: quarterStart,
                lte: adjustedQuarterEnd,
              },
            },
          }),
          db.resource.count({
            where: {
              createdAt: {
                gte: quarterStart,
                lte: adjustedQuarterEnd,
              },
            },
          }),
          db.resourceLike.count({
            where: {
              createdAt: {
                gte: quarterStart,
                lte: adjustedQuarterEnd,
              },
            },
          }),
          db.favorite.count({
            where: {
              createdAt: {
                gte: quarterStart,
                lte: adjustedQuarterEnd,
              },
            },
          }),
          db.downloadRecord.count({
            where: {
              createdAt: {
                gte: quarterStart,
                lte: adjustedQuarterEnd,
              },
            },
          }),
          db.purchase.aggregate({
            where: {
              createdAt: {
                gte: quarterStart,
                lte: adjustedQuarterEnd,
              },
            },
            _sum: {
              cost: true,
            },
          }),
          db.comment.count({
            where: {
              createdAt: {
                gte: quarterStart,
                lte: adjustedQuarterEnd,
              },
            },
          }),
        ]);

        quartersData.push({
          period: quarterLabel,
          label: quarterLabel,
          users: userCount,
          posts: postCount,
          resources: resourceCount,
          likes: likeCount,
          favorites: favoriteCount,
          downloads: downloadCount,
          revenue: revenueData._sum.cost || 0,
          comments: commentCount,
        });
      }
      return quartersData;
    }

    // 辅助函数：获取年度趋势数据
    async function getYearlyTrends(targetDate: Date, currentYear: number) {
      const yearsData = [];
      for (let i = 4; i >= 0; i--) {
        const currentYearData = targetDate.getFullYear() - i;
        const yearStart = new Date(currentYearData, 0, 1);
        const yearEnd = new Date(currentYearData, 11, 31, 23, 59, 59);

        // 判断是否是当前年份
        const isCurrentYear = currentYearData === currentYear;

        let adjustedYearEnd = yearEnd;
        if (isCurrentYear) {
          // 当前年份：使用当前本地时间
          const beijingTime = getLocalTime();
          adjustedYearEnd = new Date(
            beijingTime.getUTCFullYear(),
            beijingTime.getUTCMonth(),
            beijingTime.getUTCDate(),
            23,
            59,
            59,
            999,
          );
        }

        const yearLabel = `${currentYearData}`;

        // 获取该年份的各项数据
        const [
          userCount,
          postCount,
          resourceCount,
          likeCount,
          favoriteCount,
          downloadCount,
          revenueData,
          commentCount,
        ] = await Promise.all([
          db.user.count({
            where: {
              createdAt: {
                gte: yearStart,
                lte: adjustedYearEnd,
              },
            },
          }),
          db.post.count({
            where: {
              createdAt: {
                gte: yearStart,
                lte: adjustedYearEnd,
              },
            },
          }),
          db.resource.count({
            where: {
              createdAt: {
                gte: yearStart,
                lte: adjustedYearEnd,
              },
            },
          }),
          db.resourceLike.count({
            where: {
              createdAt: {
                gte: yearStart,
                lte: adjustedYearEnd,
              },
            },
          }),
          db.favorite.count({
            where: {
              createdAt: {
                gte: yearStart,
                lte: adjustedYearEnd,
              },
            },
          }),
          db.downloadRecord.count({
            where: {
              createdAt: {
                gte: yearStart,
                lte: adjustedYearEnd,
              },
            },
          }),
          db.purchase.aggregate({
            where: {
              createdAt: {
                gte: yearStart,
                lte: adjustedYearEnd,
              },
            },
            _sum: {
              cost: true,
            },
          }),
          db.comment.count({
            where: {
              createdAt: {
                gte: yearStart,
                lte: adjustedYearEnd,
              },
            },
          }),
        ]);

        yearsData.push({
          period: yearLabel,
          label: yearLabel,
          users: userCount,
          posts: postCount,
          resources: resourceCount,
          likes: likeCount,
          favorites: favoriteCount,
          downloads: downloadCount,
          revenue: revenueData._sum.cost || 0,
          comments: commentCount,
        });
      }
      return yearsData;
    }

    // 基于选择的月份计算今日、昨日、上周的数据
    // 注意：这里的"今日"指的是所选月份的当前日期，"昨日"指的是所选月份的前一天，"上周"指的是所选月份的前一周
    const { year: _, month: __, day: currentDay } = getLocalDateParts();

    // 计算所选月份的天数
    const daysInSelectedMonth = new Date(year, month, 0).getDate();
    // 确保所选日期不超过所选月份的天数
    const selectedDay = Math.min(currentDay, daysInSelectedMonth);

    const baseDate = new Date(year, month - 1, selectedDay);
    baseDate.setHours(0, 0, 0, 0);

    const today = new Date(baseDate);
    const yesterday = new Date(baseDate);
    yesterday.setDate(yesterday.getDate() - 1);
    const lastWeekStart = new Date(baseDate);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);
    const lastWeekEnd = new Date(baseDate);
    lastWeekEnd.setDate(lastWeekEnd.getDate() - 1);

    // 确保日期在所选月份范围内
    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 0, 23, 59, 59, 999);

    // 调整日期范围，确保不超出所选月份
    const adjustedToday = today < monthStart ? monthStart : today;
    const adjustedYesterday = yesterday < monthStart ? monthStart : yesterday;
    const adjustedLastWeekStart =
      lastWeekStart < monthStart ? monthStart : lastWeekStart;
    const adjustedLastWeekEnd =
      lastWeekEnd < monthStart ? monthStart : lastWeekEnd;

    // 获取今日数据（到当前时间）
    const todayEnd = isCurrentMonth ? new Date() : monthEnd;
    const todayData = await getDailyStats(adjustedToday, todayEnd);
    // 获取昨日数据
    const yesterdayData = await getDailyStats(adjustedYesterday, adjustedToday);
    // 获取上周数据
    const lastWeekData = await getDailyStats(
      adjustedLastWeekStart,
      adjustedLastWeekEnd,
    );

    const calculateChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? "+100.0%" : "0.0%";
      const change = ((current - previous) / previous) * 100;
      return `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`;
    };

    // 计算同比环比数据（使用月度数据）
    const monthlyTrends = await getMonthlyTrends(
      targetDate,
      currentYear,
      currentMonth,
    );
    const currentMonthData = monthlyTrends[monthlyTrends.length - 1];
    const lastMonthData = monthlyTrends[monthlyTrends.length - 2];
    const lastYearSameMonth = await getLastYearSameMonthData(year, month);

    return NextResponse.json({
      success: true,
      data: {
        trends: trendData,
        dailyStats: {
          today: todayData,
          yesterday: yesterdayData,
          lastWeek: lastWeekData,
        },
        comparisons: {
          monthOverMonth: {
            users: calculateChange(currentMonthData.users, lastMonthData.users),
            posts: calculateChange(currentMonthData.posts, lastMonthData.posts),
            resources: calculateChange(
              currentMonthData.resources,
              lastMonthData.resources,
            ),
            revenue: calculateChange(
              currentMonthData.revenue,
              lastMonthData.revenue,
            ),
            downloads: calculateChange(
              currentMonthData.downloads,
              lastMonthData.downloads,
            ),
          },
          yearOverYear: {
            users: calculateChange(
              currentMonthData.users,
              lastYearSameMonth.users,
            ),
            posts: calculateChange(
              currentMonthData.posts,
              lastYearSameMonth.posts,
            ),
            resources: calculateChange(
              currentMonthData.resources,
              lastYearSameMonth.resources,
            ),
            revenue: calculateChange(
              currentMonthData.revenue,
              lastYearSameMonth.revenue,
            ),
            downloads: calculateChange(
              currentMonthData.downloads,
              lastYearSameMonth.downloads,
            ),
          },
        },
        // 用户行为分析
        userBehavior: await getUserBehaviorStats(startOfMonth, endOfMonth),
        // 内容分析
        contentAnalysis: await getContentAnalysis(startOfMonth, endOfMonth),
        // 营收分析
        revenueAnalysis: await getRevenueAnalysis(year, month),
      },
    });
  } catch (error) {
    console.error("获取分析数据失败:", error);
    return NextResponse.json(
      { success: false, message: "获取分析数据失败" },
      { status: 500 },
    );
  }
}

// 获取每日统计数据
async function getDailyStats(startDate: Date, endDate: Date) {
  const [
    newUsers,
    newPosts,
    newResources,
    newDownloads,
    newPurchases,
    revenueData,
  ] = await Promise.all([
    db.user.count({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    }),
    db.post.count({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    }),
    db.resource.count({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    }),
    db.downloadRecord.count({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    }),
    db.purchase.count({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    }),
    db.purchase.aggregate({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      _sum: {
        cost: true,
      },
    }),
  ]);

  return {
    newUsers,
    newPosts,
    newResources,
    newDownloads,
    newPurchases,
    revenue: revenueData._sum.cost || 0,
  };
}

// 获取去年同期数据
async function getLastYearSameMonthData(year: number, month: number) {
  const lastYear = year - 1;
  const startDate = new Date(lastYear, month - 1, 1);
  const endDate = new Date(lastYear, month, 0, 23, 59, 59);

  const [users, posts, resources, downloads, revenueData] = await Promise.all([
    db.user.count({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
    }),
    db.post.count({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
    }),
    db.resource.count({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
    }),
    db.downloadRecord.count({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
    }),
    db.purchase.aggregate({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      _sum: {
        cost: true,
      },
    }),
  ]);

  return {
    users,
    posts,
    resources,
    downloads,
    revenue: revenueData._sum.cost || 0,
  };
}

// 获取用户行为统计
async function getUserBehaviorStats(startDate: Date, endDate: Date) {
  // 获取活跃用户分布（按角色）
  const allUsers = await db.user.findMany({
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    },
  });

  // 统计每个用户的角色
  const roleCount: Record<string, number> = {};
  allUsers.forEach((user) => {
    const role = user.role || "user";
    roleCount[role] = (roleCount[role] || 0) + 1;
  });

  const userRoleDistribution = Object.entries(roleCount).map(
    ([role, count]) => ({
      role,
      count,
    }),
  );

  // 获取指定日期范围内的活跃用户
  const activeUsers = await db.user.count({
    where: {
      OR: [
        {
          userProfile: {
            updatedAt: {
              gte: startDate,
              lte: endDate,
            },
          },
        },
        {
          posts: {
            some: {
              createdAt: {
                gte: startDate,
                lte: endDate,
              },
            },
          },
        },
        {
          resources: {
            some: {
              createdAt: {
                gte: startDate,
                lte: endDate,
              },
            },
          },
        },
      ],
    },
  });

  return {
    roleDistribution: userRoleDistribution,
    activeUsersLast7Days: activeUsers,
  };
}

// 转换 MIME 类型为友好的显示名称
function getFriendlyFileType(fileType: string) {
  const typeMap: Record<string, string> = {
    "image/png": "图片 (PNG)",
    "image/jpeg": "图片 (JPEG)",
    "image/gif": "图片 (GIF)",
    "image/webp": "图片 (WebP)",
    "application/pdf": "PDF 文档",
    "application/msword": "Word 文档",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      "Word 文档 (DOCX)",
    "application/vnd.ms-excel": "Excel 表格",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
      "Excel 表格 (XLSX)",
    "application/vnd.ms-powerpoint": "PowerPoint 演示",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation":
      "PowerPoint 演示 (PPTX)",
    "text/plain": "文本文件",
    "text/csv": "CSV 文件",
    "application/zip": "压缩文件 (ZIP)",
    "application/x-rar-compressed": "压缩文件 (RAR)",
    "application/json": "JSON 文件",
    "application/xml": "XML 文件",
  };
  return typeMap[fileType] || fileType;
}

// 获取内容分析
async function getContentAnalysis(startDate: Date, endDate: Date) {
  // 按类型统计资源
  const resourcesByType = await db.resource.groupBy({
    by: ["fileType"],
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    },
    _count: {
      id: true,
    },
  });

  // 获取热门资源（按下载量）
  const topResources = await db.resource.findMany({
    take: 10,
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    },
    orderBy: {
      downloads: "desc",
    },
    select: {
      id: true,
      title: true,
      downloads: true,
      views: true,
      likes: true,
    },
  });

  return {
    byType: resourcesByType.map((item) => ({
      type: getFriendlyFileType(item.fileType || "未知"),
      count: item._count.id,
    })),
    topResources,
  };
}

// 获取营收分析
async function getRevenueAnalysis(year: number, month: number) {
  // 获取本月每日营收
  const daysInMonth = new Date(year, month, 0).getDate();
  const dailyRevenue = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dayStart = new Date(year, month - 1, day);
    const dayEnd = new Date(year, month - 1, day, 23, 59, 59);

    const revenue = await db.purchase.aggregate({
      where: {
        createdAt: {
          gte: dayStart,
          lte: dayEnd,
        },
      },
      _sum: {
        cost: true,
      },
    });

    dailyRevenue.push({
      day,
      revenue: revenue._sum.cost || 0,
    });
  }

  // 获取营收来源分布（按资源类型）
  const purchases = await db.purchase.findMany({
    where: {
      createdAt: {
        gte: new Date(year, month - 1, 1),
        lte: new Date(year, month, 0, 23, 59, 59),
      },
    },
    include: {
      resource: true,
    },
  });

  const revenueByType: Record<string, { totalRevenue: number; count: number }> =
    {};
  purchases.forEach((purchase) => {
    const fileType = purchase.resource?.fileType || "未知";
    if (!revenueByType[fileType]) {
      revenueByType[fileType] = { totalRevenue: 0, count: 0 };
    }
    revenueByType[fileType].totalRevenue += purchase.cost || 0;
    revenueByType[fileType].count += 1;
  });

  const revenueByResourceType = Object.entries(revenueByType).map(
    ([type, data]) => ({
      fileType: type,
      totalRevenue: data.totalRevenue,
      purchaseCount: data.count,
    }),
  );

  return {
    daily: dailyRevenue,
    byResourceType: revenueByResourceType,
  };
}
