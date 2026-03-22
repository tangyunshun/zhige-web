import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// 获取单个风险规则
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

    const rule = await db.riskRule.findUnique({
      where: { id },
    });

    if (!rule) {
      return NextResponse.json(
        { success: false, message: "规则不存在" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      rule: {
        ...rule,
        condition: JSON.parse(rule.condition),
      },
    });
  } catch (error: any) {
    console.error("获取风险规则失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}

// 更新风险规则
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
      type,
      condition,
      scoreImpact,
      level,
      isActive,
      priority,
    } = body;

    const existingRule = await db.riskRule.findUnique({
      where: { id },
    });

    if (!existingRule) {
      return NextResponse.json(
        { success: false, message: "规则不存在" },
        { status: 404 },
      );
    }

    const updateData: any = {
      updatedBy: user.id,
    };

    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (type !== undefined) updateData.type = type;
    if (condition !== undefined)
      updateData.condition = JSON.stringify(condition);
    if (scoreImpact !== undefined)
      updateData.scoreImpact = parseInt(scoreImpact);
    if (level !== undefined) updateData.level = level;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (priority !== undefined) updateData.priority = priority;

    const rule = await db.riskRule.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "规则更新成功",
      rule,
    });
  } catch (error: any) {
    console.error("更新风险规则失败:", error);
    return NextResponse.json(
      { success: false, message: "更新失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}

// 删除风险规则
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

    const existingRule = await db.riskRule.findUnique({
      where: { id },
    });

    if (!existingRule) {
      return NextResponse.json(
        { success: false, message: "规则不存在" },
        { status: 404 },
      );
    }

    await db.riskRule.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "规则删除成功",
    });
  } catch (error: any) {
    console.error("删除风险规则失败:", error);
    return NextResponse.json(
      { success: false, message: "删除失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}
