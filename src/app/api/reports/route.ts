import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

async function checkIsAdmin(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });

  if (!user || !user.userRoles || user.userRoles.length === 0) {
    return false;
  }

  const roleIds = user.userRoles.map((ur) => ur.role.roleId);
  return roleIds.includes("admin") || roleIds.includes("super_admin");
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const reporterId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!reporterId) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    const { reportedUserId, type, reason, evidence, contentId, contentType } =
      await request.json();

    if (!reportedUserId || !reason) {
      return NextResponse.json(
        { success: false, message: "参数不完整" },
        { status: 400 },
      );
    }

    if (reporterId === reportedUserId) {
      return NextResponse.json(
        { success: false, message: "不能举报自己" },
        { status: 400 },
      );
    }

    const existingReport = await prisma.userReport.findFirst({
      where: {
        reporterId,
        reportedUserId,
        status: { in: ["pending", "processing"] },
      },
    });

    if (existingReport) {
      return NextResponse.json(
        { success: false, message: "您已举报过该用户，请等待处理结果" },
        { status: 400 },
      );
    }

    const report = await prisma.userReport.create({
      data: {
        reporterId,
        reportedUserId,
        type,
        reason,
        evidence,
        status: "pending",
      },
    });

    await updateUserRiskScore(reportedUserId);

    const reportCount = await prisma.userReport.count({
      where: {
        reportedUserId,
        status: { in: ["pending", "processing"] },
      },
    });

    if (reportCount >= 3) {
      await prisma.user.update({
        where: { id: reportedUserId },
        data: { status: "warning" },
      });

      const admins = await prisma.user.findMany({
        where: {
          userRoles: {
            some: {
              role: {
                roleId: {
                  in: ["admin", "super_admin"],
                },
              },
            },
          },
        },
        select: { id: true },
      });

      for (const admin of admins) {
        await prisma.notification.create({
          data: {
            userId: admin.id,
            type: "admin",
            title: "用户被多次举报",
            content: `用户已被 ${reportCount} 人举报，请及时处理。`,
            isRead: false,
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "举报已提交，我们会尽快处理",
      data: report,
    });
  } catch (error) {
    console.error("提交举报失败:", error);
    return NextResponse.json(
      { success: false, message: "提交失败" },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const adminId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    const isAdmin = await checkIsAdmin(adminId);

    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const reportedUserId = searchParams.get("reportedUserId");

    const where: any = {};
    if (status) where.status = status;
    if (reportedUserId) where.reportedUserId = reportedUserId;

    const reports = await prisma.userReport.findMany({
      where,
      include: {
        reporter: {
          select: {
            username: true,
            userProfile: {
              select: {
                nickname: true,
              },
            },
          },
        },
        reportedUser: {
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
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: reports,
    });
  } catch (error) {
    console.error("获取举报列表失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败" },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const adminId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    const isAdmin = await checkIsAdmin(adminId);

    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const { reportId, action, result } = await request.json();

    if (!reportId || !action) {
      return NextResponse.json(
        { success: false, message: "参数不完整" },
        { status: 400 },
      );
    }

    const report = await prisma.userReport.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      return NextResponse.json(
        { success: false, message: "举报记录不存在" },
        { status: 404 },
      );
    }

    await prisma.userReport.update({
      where: { id: reportId },
      data: {
        status: action === "resolve" ? "resolved" : "rejected",
        result,
        handledBy: adminId,
        handledAt: new Date(),
      },
    });

    await prisma.notification.create({
      data: {
        userId: report.reporterId,
        type: "system",
        title: "举报处理结果",
        content:
          action === "resolve"
            ? "您举报的内容已被核实并处理，感谢您对社区秩序的维护！"
            : "您举报的内容经核实未违规，感谢您对社区的关注。",
        isRead: false,
      },
    });

    if (action === "resolve") {
      await updateUserRiskScore(report.reportedUserId);
    }

    return NextResponse.json({
      success: true,
      message: action === "resolve" ? "已处理举报" : "已驳回举报",
    });
  } catch (error) {
    console.error("处理举报失败:", error);
    return NextResponse.json(
      { success: false, message: "处理失败" },
      { status: 500 },
    );
  }
}

async function updateUserRiskScore(userId: string) {
  const recentAnomalies = await prisma.loginAnomaly.count({
    where: {
      userId,
      is_resolved: false,
      createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    },
  });

  const violations = await prisma.violationRecord.count({
    where: {
      userId,
      status: "active",
    },
  });

  const reports = await prisma.userReport.count({
    where: {
      reportedUserId: userId,
      status: { in: ["pending", "processing"] },
    },
  });

  let score = 0;
  score += Math.min(recentAnomalies * 10, 30);
  score += Math.min(violations * 20, 40);
  score += Math.min(reports * 10, 30);

  let level = "low";
  if (score >= 80) level = "critical";
  else if (score >= 60) level = "high";
  else if (score >= 30) level = "medium";

  await prisma.userRiskScore.upsert({
    where: { userId },
    update: {
      score,
      level,
      factors: JSON.stringify({
        anomalyCount: recentAnomalies,
        violationCount: violations,
        reportCount: reports,
      }),
      last_calculated: new Date(),
    },
    create: {
      id: userId,
      userId,
      score,
      level,
      factors: JSON.stringify({
        anomalyCount: recentAnomalies,
        violationCount: violations,
        reportCount: reports,
      }),
    },
  });

  if (level === "high" || level === "critical") {
    await prisma.user.update({
      where: { id: userId },
      data: { status: "warning" },
    });
  }
}
