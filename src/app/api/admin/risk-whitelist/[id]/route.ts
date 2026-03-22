import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// 获取单个白名单记录
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const { id } = await params;

    const whitelist = await db.riskWhitelist.findUnique({
      where: { id },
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
    });

    if (!whitelist) {
      return NextResponse.json(
        { success: false, message: "记录不存在" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      whitelist,
    });
  } catch (error: any) {
    console.error("获取白名单记录失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}

// 更新白名单记录
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { reason, expiresAt, isActive } = body;

    const existing = await db.riskWhitelist.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "记录不存在" },
        { status: 404 },
      );
    }

    const updateData: any = {
      updatedBy: user.id,
    };

    if (reason !== undefined) updateData.reason = reason;
    if (expiresAt !== undefined) {
      updateData.expiresAt = expiresAt ? new Date(expiresAt) : null;
    }
    if (isActive !== undefined) updateData.isActive = isActive;

    const whitelist = await db.riskWhitelist.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "白名单记录更新成功",
      whitelist,
    });
  } catch (error: any) {
    console.error("更新白名单记录失败:", error);
    return NextResponse.json(
      { success: false, message: "更新失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}

// 从白名单移除用户
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const { id } = await params;

    const existing = await db.riskWhitelist.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "记录不存在" },
        { status: 404 },
      );
    }

    // 软删除：将isActive设为false
    await db.riskWhitelist.update({
      where: { id },
      data: {
        isActive: false,
        updatedBy: user.id,
      },
    });

    // 记录操作日志
    await db.adminOperationLog.create({
      data: {
        adminId: user.id,
        targetUserId: existing.userId,
        operationType: "remove_whitelist",
        operationData: JSON.stringify({ previousReason: existing.reason }),
        status: "success",
      },
    });

    return NextResponse.json({
      success: true,
      message: "用户已从白名单移除",
    });
  } catch (error: any) {
    console.error("移除白名单失败:", error);
    return NextResponse.json(
      { success: false, message: "移除失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}
