import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

// 违规内容类型
const VIOLATION_TYPES = {
  SPAM: "spam",           // 垃圾信息
  ABUSE: "abuse",         // 辱骂攻击
  PORNOGRAPHY: "porn",    // 色情内容
  POLITICAL: "political", // 政治敏感
  COPYRIGHT: "copyright", // 版权侵权
  FRAUD: "fraud",         // 欺诈信息
  OTHER: "other",         // 其他违规
};

// 创建违规记录
export async function POST(request: NextRequest) {
  try {
    // 验证管理员权限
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

    const {
      userId,
      type,
      subtype,
      contentId,
      contentType,
      reason,
      evidence,
      severity = "medium",
    } = await request.json();

    if (!userId || !type || !reason) {
      return NextResponse.json(
        { success: false, message: "参数不完整" },
        { status: 400 },
      );
    }

    // 创建违规记录
    const violation = await prisma.violationRecord.create({
      data: {
        userId,
        type,
        subtype,
        contentId,
        contentType,
        reason,
        evidence,
        severity,
        status: "active",
        handledBy: adminId,
        handledAt: new Date(),
      },
    });

    // 更新用户风险评分
    await updateUserRiskScore(userId);

    // 发送通知给用户
    await prisma.notification.create({
      data: {
        userId,
        type: "system",
        title: "违规警告",
        content: `您的${contentType ? getContentTypeName(contentType) : "内容"}因"${reason}"被标记为违规，请遵守社区规范。`,
        isRead: false,
      },
    });

    // 如果严重违规，限制用户功能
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

// 获取违规记录列表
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

// 更新用户风险评分
async function updateUserRiskScore(userId: string) {
  const recentAnomalies = await prisma.loginAnomaly.count({
    where: {
      userId,
      isResolved: false,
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
        loginAnomalies: recentAnomalies,
        violations,
        reports,
      }),
      lastCalculated: new Date(),
    },
    create: {
      userId,
      score,
      level,
      factors: JSON.stringify({
        loginAnomalies: recentAnomalies,
        violations,
        reports,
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

function getContentTypeName(type: string): string {
  const names: Record<string, string> = {
    post: "帖子",
    resource: "资源",
    comment: "评论",
    user: "用户信息",
  };
  return names[type] || type;
}
