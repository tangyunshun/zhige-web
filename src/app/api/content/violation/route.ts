import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

const VIOLATION_TYPES = {
  SPAM: "spam",
  ABUSE: "abuse",
  PORNOGRAPHY: "porn",
  POLITICAL: "political",
  COPYRIGHT: "copyright",
  FRAUD: "fraud",
  OTHER: "other",
};

export async function POST(request: NextRequest) {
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

    const admin = await prisma.user.findUnique({
      where: { id: adminId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 403 },
      );
    }

    const userRoleIds = admin.userRoles?.map((ur) => ur.role.roleId) || [];
    const isAdmin =
      userRoleIds.includes("admin") || userRoleIds.includes("super_admin");

    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const {
      userId,
      type,
      reason,
      severity = "medium",
      relatedContent,
    } = await request.json();

    if (!userId || !type || !reason) {
      return NextResponse.json(
        { success: false, message: "参数不完整" },
        { status: 400 },
      );
    }

    const violation = await prisma.violationRecord.create({
      data: {
        userId,
        type,
        description: reason,
        severity,
        status: "active",
        relatedContent,
        handledBy: adminId,
        handledAt: new Date(),
      },
    });

    await updateUserRiskScore(userId);

    await prisma.notification.create({
      data: {
        userId,
        type: "system",
        title: "违规警告",
        content: `您的内容因"${reason}"被标记为违规，请遵守社区规范。`,
        isRead: false,
      },
    });

    if (severity === "high") {
      await prisma.user.update({
        where: { id: userId },
        data: { status: "warning" },
      });
    }

    return NextResponse.json({
      success: true,
      message: "违规记录已创建",
      data: violation,
    });
  } catch (error) {
    console.error("创建违规记录失败:", error);
    return NextResponse.json(
      { success: false, message: "创建失败" },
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

    const admin = await prisma.user.findUnique({
      where: { id: adminId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 403 },
      );
    }

    const userRoleIds = admin.userRoles?.map((ur) => ur.role.roleId) || [];
    const isAdmin =
      userRoleIds.includes("admin") || userRoleIds.includes("super_admin");

    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const status = searchParams.get("status");
    const type = searchParams.get("type");

    const where: any = {};
    if (userId) where.userId = userId;
    if (status) where.status = status;
    if (type) where.type = type;

    const violations = await prisma.violationRecord.findMany({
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
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: violations,
    });
  } catch (error) {
    console.error("获取违规记录失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败" },
      { status: 500 },
    );
  }
}

async function updateUserRiskScore(userId: string) {
  const recentAnomalies = await prisma.loginAnomaly.count({
    where: {
      userId,
      status: "unresolved",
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
      anomalyCount: recentAnomalies,
      violationCount: violations,
      reportCount: reports,
      lastScoreUpdate: new Date(),
    },
    create: {
      userId,
      score,
      level,
      anomalyCount: recentAnomalies,
      violationCount: violations,
      reportCount: reports,
    },
  });

  if (level === "high" || level === "critical") {
    await prisma.user.update({
      where: { id: userId },
      data: { status: "warning" },
    });
  }
}
