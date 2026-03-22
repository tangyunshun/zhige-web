import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// 获取白名单列表
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const isActive = searchParams.get("isActive");

    const where: any = {};
    if (isActive !== null) {
      where.isActive = isActive === "true";
    }

    // 检查过期
    const now = new Date();
    await db.riskWhitelist.updateMany({
      where: {
        isActive: true,
        expiresAt: { lt: now },
      },
      data: { isActive: false },
    });

    const whitelist = await db.riskWhitelist.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            status: true,
            userProfile: {
              select: {
                nickname: true,
                avatar: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      whitelist,
    });
  } catch (error: any) {
    console.error("获取白名单失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败: " + (error.message || error) },
      { status: 500 }
    );
  }
}

// 添加用户到白名单
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { userId, reason, expiresAt } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "请选择用户" },
        { status: 400 }
      );
    }

    // 检查用户是否存在
    const targetUser = await db.user.findUnique({
      where: { id: userId },
    });

    if (!targetUser) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 }
      );
    }

    // 检查是否已在白名单
    const existing = await db.riskWhitelist.findUnique({
      where: { userId },
    });

    if (existing && existing.isActive) {
      return NextResponse.json(
        { success: false, message: "该用户已在白名单中" },
        { status: 400 }
      );
    }

    let whitelistEntry;

    if (existing) {
      // 更新已存在的记录
      whitelistEntry = await db.riskWhitelist.update({
        where: { userId },
        data: {
          isActive: true,
          reason: reason || existing.reason,
          expiresAt: expiresAt ? new Date(expiresAt) : null,
          updatedBy: user.id,
        },
      });
    } else {
      // 创建新记录
      whitelistEntry = await db.riskWhitelist.create({
        data: {
          userId,
          reason: reason || "",
          expiresAt: expiresAt ? new Date(expiresAt) : null,
          createdBy: user.id,
        },
      });
    }

    // 记录操作日志
    await db.adminOperationLog.create({
      data: {
        adminId: user.id,
        targetUserId: userId,
        operationType: "add_whitelist",
        operationData: JSON.stringify({ reason, expiresAt }),
        status: "success",
      },
    });

    return NextResponse.json({
      success: true,
      message: "用户已添加到白名单",
      whitelist: whitelistEntry,
    });
  } catch (error: any) {
    console.error("添加白名单失败:", error);
    return NextResponse.json(
      { success: false, message: "添加失败: " + (error.message || error) },
      { status: 500 }
    );
  }
}
