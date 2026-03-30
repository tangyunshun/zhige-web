import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

// GET - 获取所有 VIP 特权
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const isActive = searchParams.get("isActive");

    const where: any = {};

    // 模糊搜索
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { privilegeId: { contains: search } },
        { description: { contains: search } },
      ];
    }

    // 状态筛选
    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === "true";
    }

    const privileges = await prisma.vipPrivilege.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ privileges });
  } catch (error) {
    console.error("获取 VIP 特权失败:", error);
    return NextResponse.json({ error: "获取 VIP 特权失败" }, { status: 500 });
  }
}

// POST - 创建新的 VIP 特权
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { privilegeId, name, description, hasConfigValue } = body;

    // 验证必填字段
    if (!privilegeId || !name) {
      return NextResponse.json(
        { error: "特权 ID 和名称为必填项" },
        { status: 400 },
      );
    }

    // 检查特权 ID 是否已存在
    const existing = await prisma.vipPrivilege.findUnique({
      where: { privilegeId },
    });

    if (existing) {
      return NextResponse.json({ error: "特权 ID 已存在" }, { status: 400 });
    }

    const privilege = await prisma.vipPrivilege.create({
      data: {
        privilegeId,
        name,
        description: description || null,
        hasConfigValue: hasConfigValue || false,
        isActive: true,
      },
    });

    return NextResponse.json({ privilege });
  } catch (error) {
    console.error("创建 VIP 特权失败:", error);
    return NextResponse.json({ error: "创建 VIP 特权失败" }, { status: 500 });
  }
}

// PUT - 更新 VIP 特权
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, privilegeId, name, description, hasConfigValue, isActive } =
      body;

    if (!id) {
      return NextResponse.json({ error: "缺少特权 ID" }, { status: 400 });
    }

    // 检查特权 ID 是否被其他记录使用
    if (privilegeId) {
      const existing = await prisma.vipPrivilege.findFirst({
        where: {
          privilegeId,
          NOT: { id },
        },
      });

      if (existing) {
        return NextResponse.json(
          { error: "特权 ID 已被其他记录使用" },
          { status: 400 },
        );
      }
    }

    // 构建更新数据对象，只更新传入的字段
    const updateData: any = {};
    if (privilegeId !== undefined) updateData.privilegeId = privilegeId;
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (hasConfigValue !== undefined) updateData.hasConfigValue = hasConfigValue;
    if (isActive !== undefined) updateData.isActive = isActive;

    const privilege = await prisma.vipPrivilege.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ privilege });
  } catch (error) {
    console.error("更新 VIP 特权失败:", error);
    return NextResponse.json({ error: "更新 VIP 特权失败" }, { status: 500 });
  }
}

// DELETE - 删除 VIP 特权
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const ids = searchParams.get("ids");

    if (!ids) {
      return NextResponse.json(
        { error: "缺少要删除的特权 ID" },
        { status: 400 },
      );
    }

    const idArray = ids.split(",").map(Number);

    // 检查是否有 VIP 等级正在使用这些特权
    const inUse = await prisma.vipLevelPrivilege.findFirst({
      where: {
        privilegeId: {
          in: idArray,
        },
      },
    });

    if (inUse) {
      return NextResponse.json(
        { error: "有 VIP 等级正在使用这些特权，无法删除" },
        { status: 400 },
      );
    }

    await prisma.vipPrivilege.deleteMany({
      where: {
        id: { in: idArray },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("删除 VIP 特权失败:", error);
    return NextResponse.json({ error: "删除 VIP 特权失败" }, { status: 500 });
  }
}
