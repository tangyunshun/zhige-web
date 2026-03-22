import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// 获取单个预警配置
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

    const config = await db.riskAlertConfig.findUnique({
      where: { id },
    });

    if (!config) {
      return NextResponse.json(
        { success: false, message: "配置不存在" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      config,
    });
  } catch (error: any) {
    console.error("获取预警配置失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}

// 更新预警配置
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
    const {
      name,
      description,
      minScore,
      level,
      notifyAdmin,
      notifyEmail,
      notifySystem,
      autoAction,
      autoActionDelay,
      isActive,
    } = body;

    const existingConfig = await db.riskAlertConfig.findUnique({
      where: { id },
    });

    if (!existingConfig) {
      return NextResponse.json(
        { success: false, message: "配置不存在" },
        { status: 404 },
      );
    }

    const updateData: any = {
      updatedBy: user.id,
    };

    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (minScore !== undefined) updateData.minScore = parseInt(minScore);
    if (level !== undefined) updateData.level = level;
    if (notifyAdmin !== undefined) updateData.notifyAdmin = notifyAdmin;
    if (notifyEmail !== undefined) updateData.notifyEmail = notifyEmail;
    if (notifySystem !== undefined) updateData.notifySystem = notifySystem;
    if (autoAction !== undefined) updateData.autoAction = autoAction;
    if (autoActionDelay !== undefined)
      updateData.autoActionDelay = autoActionDelay;
    if (isActive !== undefined) updateData.isActive = isActive;

    const config = await db.riskAlertConfig.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "预警配置更新成功",
      config,
    });
  } catch (error: any) {
    console.error("更新预警配置失败:", error);
    return NextResponse.json(
      { success: false, message: "更新失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}

// 删除预警配置
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    const existingConfig = await db.riskAlertConfig.findUnique({
      where: { id },
    });

    if (!existingConfig) {
      return NextResponse.json(
        { success: false, message: "配置不存在" },
        { status: 404 },
      );
    }

    await db.riskAlertConfig.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "预警配置删除成功",
    });
  } catch (error: any) {
    console.error("删除预警配置失败:", error);
    return NextResponse.json(
      { success: false, message: "删除失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}
