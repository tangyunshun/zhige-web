import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
// GET - 获取所有标签（支持分页、搜索、筛选）
export async function GET(request: NextRequest) {
  try {
    console.log("开始获取标签列表");

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";

    // 构建查询条件
    const where: any = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { slug: { contains: search } },
        { description: { contains: search } },
      ];
    }
    
    if (status === "active") {
      where.isActive = true;
    } else if (status === "disabled") {
      where.isActive = false;
    }

    // 获取总数
    const total = await db.tag.count({ where });

    // 获取标签列表
    const tags = await db.tag.findMany({
      where,
      orderBy: { sortOrder: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    // 格式化返回数据
    const formattedTags = tags.map((tag) => ({
      id: tag.id.toString(),
      name: tag.name,
      slug: tag.slug,
      color: tag.color,
      description: tag.description || "",
      sortOrder: tag.sortOrder,
      isActive: tag.isActive,
      resourceCount: tag.resourceCount,
      createdAt: tag.createdAt.toISOString(),
      updatedAt: tag.updatedAt.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      data: formattedTags,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("获取标签列表失败:", error);
    return NextResponse.json(
      { success: false, message: "获取标签列表失败" },
      { status: 500 },
    );
  }
}

// POST - 创建新标签
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);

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
    const { name, slug, color, description, sortOrder, isActive } = body;

    // 验证必填字段
    if (!name || !slug) {
      return NextResponse.json(
        { success: false, message: "标签名称和标识不能为空" },
        { status: 400 },
      );
    }

    // 检查 slug 是否已存在
    const existing = await db.tag.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: "标签标识已存在" },
        { status: 400 },
      );
    }

    // 创建标签（默认为启用状态）
    const tag = await db.tag.create({
      data: {
        name,
        slug,
        color: color || "#6366f1",
        description,
        sortOrder: sortOrder || 0,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: tag.id.toString(),
        name: tag.name,
        slug: tag.slug,
        color: tag.color,
        description: tag.description || "",
        sortOrder: tag.sortOrder,
        isActive: tag.isActive,
        resourceCount: 0,
        createdAt: tag.createdAt.toISOString(),
        updatedAt: tag.updatedAt.toISOString(),
      },
      message: "标签创建成功",
    });
  } catch (error) {
    console.error("创建标签失败:", error);
    return NextResponse.json(
      { success: false, message: "创建标签失败" },
      { status: 500 },
    );
  }
}

// PUT - 更新标签
export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request);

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
    const { id, name, slug, color, description, sortOrder, isActive } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "标签 ID 不能为空" },
        { status: 400 },
      );
    }

    // 验证标签是否存在
    const existing = await db.tag.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "标签不存在" },
        { status: 404 },
      );
    }

    // 检查 slug 是否已被其他标签使用
    if (slug && slug !== existing.slug) {
      const duplicate = await db.tag.findUnique({
        where: { slug },
      });

      if (duplicate) {
        return NextResponse.json(
          { success: false, message: "标签标识已存在" },
          { status: 400 },
        );
      }
    }

    // 更新标签
    const updated = await db.tag.update({
      where: { id: parseInt(id) },
      data: {
        name: name || existing.name,
        slug: slug || existing.slug,
        color: color !== undefined ? color : existing.color,
        description: description !== undefined ? description : existing.description,
        sortOrder: sortOrder !== undefined ? sortOrder : existing.sortOrder,
        isActive: isActive !== undefined ? isActive : existing.isActive,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updated.id.toString(),
        name: updated.name,
        slug: updated.slug,
        color: updated.color,
        description: updated.description || "",
        sortOrder: updated.sortOrder,
        isActive: updated.isActive,
        resourceCount: updated.resourceCount,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
      message: "标签更新成功",
    });
  } catch (error) {
    console.error("更新标签失败:", error);
    return NextResponse.json(
      { success: false, message: "更新标签失败" },
      { status: 500 },
    );
  }
}

// DELETE - 删除标签
export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser(request);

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
        { success: false, message: "标签 ID 不能为空" },
        { status: 400 },
      );
    }

    // 检查标签是否存在
    const tag = await db.tag.findUnique({
      where: { id: parseInt(id) },
    });

    if (!tag) {
      return NextResponse.json(
        { success: false, message: "标签不存在" },
        { status: 404 },
      );
    }

    // 检查是否有资源使用该标签
    if (tag.resourceCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `有 ${tag.resourceCount} 个资源正在使用该标签，无法删除`,
        },
        { status: 400 },
      );
    }

    // 删除标签
    await db.tag.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({
      success: true,
      message: "标签删除成功",
    });
  } catch (error) {
    console.error("删除标签失败:", error);
    return NextResponse.json(
      { success: false, message: "删除标签失败" },
      { status: 500 },
    );
  }
}

// PATCH - 切换标签启用/禁用状态
export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthUser(request);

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
    const { id, isActive } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "标签 ID 不能为空" },
        { status: 400 },
      );
    }

    // 检查标签是否存在
    const tag = await db.tag.findUnique({
      where: { id: parseInt(id) },
    });

    if (!tag) {
      return NextResponse.json(
        { success: false, message: "标签不存在" },
        { status: 404 },
      );
    }

    // 如果要禁用，检查是否有资源在使用
    if (isActive === false && tag.resourceCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `有 ${tag.resourceCount} 个资源正在使用该标签，无法禁用`,
        },
        { status: 400 },
      );
    }

    // 切换标签状态
    const updated = await db.tag.update({
      where: { id: parseInt(id) },
      data: {
        isActive: isActive,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updated.id.toString(),
        isActive: updated.isActive,
      },
      message: isActive ? "标签已启用" : "标签已禁用",
    });
  } catch (error) {
    console.error("切换标签状态失败:", error);
    return NextResponse.json(
      { success: false, message: "切换标签状态失败" },
      { status: 500 },
    );
  }
}
