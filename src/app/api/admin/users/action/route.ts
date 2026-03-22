import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

async function logAdminOperation(
  adminId: string,
  targetUserId: string,
  operationType: string,
  operationData: any,
  status: string = "success",
  errorMessage?: string,
) {
  try {
    await prisma.adminOperationLog.create({
      data: {
        adminId,
        targetUserId,
        operationType,
        operationData: JSON.stringify(operationData),
        status,
        errorMessage,
      },
    });
  } catch (error) {
    console.error("记录管理员操作日志失败:", error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("zhige_token")?.value;

    const adminId = await parseUserIdFromCookie(token);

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
          include: { role: true },
        },
      },
    });

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    const adminRoles = admin.userRoles.map((ur) => ur.role.roleId);
    if (!adminRoles.includes("admin") && !adminRoles.includes("super_admin")) {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const { userId, action, reason } = await request.json();

    if (!userId || !action) {
      return NextResponse.json(
        { success: false, message: "参数不完整" },
        { status: 400 },
      );
    }

    // 验证操作原因（封禁和警告操作需要原因）
    if ((action === "ban" || action === "warn") && (!reason || reason.trim().length < 5)) {
      return NextResponse.json(
        { success: false, message: "请提供操作原因（至少5个字符）" },
        { status: 400 },
      );
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: { role: true },
        },
      },
    });

    if (!targetUser) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 },
      );
    }

    const targetRoles = targetUser.userRoles.map((ur) => ur.role.roleId);
    const isTargetSuperAdmin = targetRoles.includes("super_admin");
    const isTargetAdmin = targetRoles.includes("admin");

    if (adminRoles.includes("super_admin")) {
      if (isTargetSuperAdmin && userId !== adminId) {
        return NextResponse.json(
          { success: false, message: "不能操作其他超级管理员" },
          { status: 403 },
        );
      }
    } else if (adminRoles.includes("admin")) {
      if (isTargetSuperAdmin || isTargetAdmin) {
        return NextResponse.json(
          { success: false, message: "管理员不能操作其他管理员或超级管理员" },
          { status: 403 },
        );
      }
    }

    let updateData: any = {};
    let message = "";
    let operationType = "";

    switch (action) {
      case "ban":
        updateData = { status: "banned" };
        message = "用户已封禁";
        operationType = "ban_user";
        break;
      case "warn":
        updateData = { status: "warning" };
        message = "用户已警告";
        operationType = "warn_user";
        break;
      case "unban":
      case "activate":
        updateData = { status: "active" };
        message = "用户已解除限制";
        operationType = "activate_user";
        break;
      case "add_whitelist":
        await prisma.riskWhitelist.upsert({
          where: { userId },
          update: { isActive: true, reason: reason || "" },
          create: { userId, reason: reason || "", createdBy: adminId },
        });
        message = "用户已加入白名单";
        operationType = "add_whitelist";
        break;
      case "remove_whitelist":
        await prisma.riskWhitelist.updateMany({
          where: { userId },
          data: { isActive: false },
        });
        message = "用户已移出白名单";
        operationType = "remove_whitelist";
        break;
      case "recalculate_risk":
        const riskScore = await prisma.userRiskScore.findUnique({
          where: { userId },
        });
        
        if (riskScore) {
          const newScore = Math.max(0, Math.min(100, riskScore.score - 10));
          let newLevel = "low";
          if (newScore >= 80) newLevel = "critical";
          else if (newScore >= 60) newLevel = "high";
          else if (newScore >= 40) newLevel = "medium";
          
          await prisma.userRiskScore.update({
            where: { userId },
            data: {
              score: newScore,
              level: newLevel,
              lastScoreUpdate: new Date(),
            },
          });
        } else {
          await prisma.userRiskScore.create({
            data: {
              userId,
              score: 10,
              level: "low",
              lastScoreUpdate: new Date(),
            },
          });
        }
        message = "风险评分已重新计算";
        operationType = "recalculate_risk";
        break;
      default:
        return NextResponse.json(
          { success: false, message: "无效的操作类型" },
          { status: 400 },
        );
    }

    if (action !== "add_whitelist" && action !== "remove_whitelist" && action !== "recalculate_risk") {
      await prisma.user.update({
        where: { id: userId },
        data: updateData,
      });
    }

    await logAdminOperation(adminId, userId, operationType, {
      action,
      previousStatus: targetUser.status,
      newStatus: updateData.status,
      reason: reason || "",
    });

    return NextResponse.json({
      success: true,
      message,
    });
  } catch (error: any) {
    console.error("用户操作失败:", error);
    return NextResponse.json(
      { success: false, message: "操作失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}
