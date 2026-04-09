import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth-utils";

// GET - 获取文件类型分类和扩展名列表
export async function GET(request: NextRequest) {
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

    // 获取所有分类
    const categories = await prisma.fileCategory.findMany({
      where: {
        isActive: true,
      },
      include: {
        sys_file_extension: {
          select: {
            id: true,
            ext: true,
            isActive: true,
            description: true,
          },
        },
      },
      orderBy: {
        sort: "asc",
      },
    });

    // 格式化数据
    const formattedCategories = categories.map((cat) => ({
      id: cat.id.toString(),
      code: cat.code,
      name: cat.name,
      description: cat.description || "",
      icon: cat.icon || "📁",
      totalCount: cat.sys_file_extension.length,
      activeCount: cat.sys_file_extension.filter((ext) => ext.isActive).length,
      extensions: cat.sys_file_extension.map((ext) => ({
        id: ext.id.toString(),
        ext: ext.ext,
        isActive: ext.isActive,
        description: ext.description || "",
      })),
    }));

    return NextResponse.json({
      success: true,
      data: formattedCategories,
    });
  } catch (error) {
    console.error("获取文件类型列表失败:", error);
    return NextResponse.json(
      { success: false, message: "获取文件类型列表失败" },
      { status: 500 },
    );
  }
}

// POST - 添加文件扩展名
export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { categoryId, ext, description } = body;

    if (!categoryId || !ext) {
      return NextResponse.json(
        { success: false, message: "参数不完整" },
        { status: 400 },
      );
    }

    // 检查分类是否存在
    const category = await prisma.fileCategory.findUnique({
      where: { id: parseInt(categoryId) },
    });

    if (!category) {
      return NextResponse.json(
        { success: false, message: "分类不存在" },
        { status: 404 },
      );
    }

    // 检查扩展名是否已存在
    const existing = await prisma.sys_file_extension.findUnique({
      where: { ext: ext.toLowerCase() },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: "该扩展名已存在" },
        { status: 400 },
      );
    }

    // 创建扩展名
    const newExt = await prisma.sys_file_extension.create({
      data: {
        ext: ext.toLowerCase(),
        category_id: parseInt(categoryId),
        description: description || null,
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "添加成功",
      data: {
        id: newExt.id.toString(),
        ext: newExt.ext,
        isActive: newExt.isActive,
        description: newExt.description || "",
      },
    });
  } catch (error) {
    console.error("添加文件扩展名失败:", error);
    return NextResponse.json(
      { success: false, message: "添加文件扩展名失败" },
      { status: 500 },
    );
  }
}

// PATCH - 更新文件扩展名
export async function PATCH(request: NextRequest) {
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

    const body = await request.json();
    const { id, ext, description, isActive } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "参数不完整" },
        { status: 400 },
      );
    }

    // 检查扩展名是否存在
    const existing = await prisma.sys_file_extension.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "扩展名不存在" },
        { status: 404 },
      );
    }

    // 如果要修改扩展名，检查新扩展名是否已存在
    if (ext && ext !== existing.ext) {
      const duplicate = await prisma.sys_file_extension.findUnique({
        where: { ext: ext.toLowerCase() },
      });

      if (duplicate) {
        return NextResponse.json(
          { success: false, message: "该扩展名已存在" },
          { status: 400 },
        );
      }
    }

    // 更新扩展名
    const updated = await prisma.sys_file_extension.update({
      where: { id: parseInt(id) },
      data: {
        ...(ext && { ext: ext.toLowerCase() }),
        ...(description !== undefined && { description }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({
      success: true,
      message: "更新成功",
      data: {
        id: updated.id.toString(),
        ext: updated.ext,
        isActive: updated.isActive,
        description: updated.description || "",
      },
    });
  } catch (error) {
    console.error("更新文件扩展名失败:", error);
    return NextResponse.json(
      { success: false, message: "更新文件扩展名失败" },
      { status: 500 },
    );
  }
}

// DELETE - 删除文件扩展名
export async function DELETE(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "参数不完整" },
        { status: 400 },
      );
    }

    // 检查扩展名是否存在
    const existing = await prisma.sys_file_extension.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "扩展名不存在" },
        { status: 404 },
      );
    }

    // 删除扩展名
    await prisma.sys_file_extension.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({
      success: true,
      message: "删除成功",
    });
  } catch (error) {
    console.error("删除文件扩展名失败:", error);
    return NextResponse.json(
      { success: false, message: "删除文件扩展名失败" },
      { status: 500 },
    );
  }
}
