import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// GET - 获取所有分类（支持分页、搜索、筛选）
export async function GET(request: NextRequest) {
  try {
    console.log("开始获取分类列表");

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
        { code: { contains: search } },
        { description: { contains: search } },
      ];
    }
    
    if (status === "active") {
      where.isActive = true;
    } else if (status === "disabled") {
      where.isActive = false;
    }

    // 获取总数
    const total = await db.fileCategory.count({ where });

    // 获取分类列表
    const categories = await db.fileCategory.findMany({
      where,
      orderBy: { sort: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    // 获取每个分类的资源数量（这里需要根据实际情况调整）
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        // 由于 Resource 模型中没有 categoryId 字段，暂时返回 0
        // 如果需要关联，需要添加 categoryId 字段到 Resource 模型
        const resourceCount = 0;
        
        return {
          id: category.id.toString(),
          name: category.name,
          slug: category.code,
          description: category.description || "",
          icon: category.icon || "📁",
          sortOrder: category.sort,
          isActive: category.isActive,
          parentId: category.parentId?.toString() || null,
          resourceCount,
          createdAt: category.createdAt.toISOString(),
          updatedAt: category.updatedAt.toISOString(),
          hasChildren: false, // 暂时不支持子分类
        };
      })
    );

    return NextResponse.json({
      success: true,
      data: categoriesWithCount,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("获取分类列表失败:", error);
    return NextResponse.json(
      { success: false, message: "获取分类列表失败" },
      { status: 500 },
    );
  }
}

// POST - 创建新分类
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
    const { name, slug, description, icon, sortOrder, parentId, isActive } =
      body;

    // 验证必填字段
    if (!name || !slug) {
      return NextResponse.json(
        { success: false, message: "分类名称和标识不能为空" },
        { status: 400 },
      );
    }

    // 检查 slug 是否已存在
    const existing = await db.fileCategory.findUnique({
      where: { code: slug },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: "分类标识已存在" },
        { status: 400 },
      );
    }

    // 验证父级分类是否存在
    if (parentId) {
      const parent = await db.fileCategory.findUnique({
        where: { id: parseInt(parentId) },
      });

      if (!parent) {
        return NextResponse.json(
          { success: false, message: "父级分类不存在" },
          { status: 400 },
        );
      }
    }

    // 创建分类（默认为启用状态）
    const category = await db.fileCategory.create({
      data: {
        name,
        code: slug,
        description,
        icon: icon || "📁",
        sort: sortOrder || 0,
        parentId: parentId ? parseInt(parentId) : null,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: category.id.toString(),
        name: category.name,
        slug: category.code,
        description: category.description || "",
        icon: category.icon || "📁",
        sortOrder: category.sort,
        isActive: category.isActive,
        parentId: category.parentId?.toString() || null,
        resourceCount: 0,
        createdAt: category.createdAt.toISOString(),
        updatedAt: category.updatedAt.toISOString(),
      },
      message: "分类创建成功",
    });
  } catch (error) {
    console.error("创建分类失败:", error);
    return NextResponse.json(
      { success: false, message: "创建分类失败" },
      { status: 500 },
    );
  }
}

// PUT - 更新分类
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
    const { id, name, slug, description, icon, sortOrder, parentId, isActive } =
      body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "分类 ID 不能为空" },
        { status: 400 },
      );
    }

    // 验证分类是否存在
    const existing = await db.fileCategory.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "分类不存在" },
        { status: 404 },
      );
    }

    // 检查 slug 是否已被其他分类使用
    if (slug && slug !== existing.code) {
      const duplicate = await db.fileCategory.findUnique({
        where: { code: slug },
      });

      if (duplicate) {
        return NextResponse.json(
          { success: false, message: "分类标识已存在" },
          { status: 400 },
        );
      }
    }

    // 验证父级分类
    if (parentId) {
      if (parentId === id) {
        return NextResponse.json(
          { success: false, message: "不能将自己设为父级分类" },
          { status: 400 },
        );
      }

      const parent = await db.fileCategory.findUnique({
        where: { id: parseInt(parentId) },
      });

      if (!parent) {
        return NextResponse.json(
          { success: false, message: "父级分类不存在" },
          { status: 400 },
        );
      }
    }

    // 更新分类
    const updated = await db.fileCategory.update({
      where: { id: parseInt(id) },
      data: {
        name: name || existing.name,
        code: slug || existing.code,
        description: description !== undefined ? description : existing.description,
        icon: icon !== undefined ? icon : existing.icon,
        sort: sortOrder !== undefined ? sortOrder : existing.sort,
        parentId: parentId !== undefined ? (parentId ? parseInt(parentId) : null) : existing.parentId,
        isActive: isActive !== undefined ? isActive : existing.isActive,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updated.id.toString(),
        name: updated.name,
        slug: updated.code,
        description: updated.description || "",
        icon: updated.icon || "📁",
        sortOrder: updated.sort,
        isActive: updated.isActive,
        parentId: updated.parentId?.toString() || null,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
      message: "分类更新成功",
    });
  } catch (error) {
    console.error("更新分类失败:", error);
    return NextResponse.json(
      { success: false, message: "更新分类失败" },
      { status: 500 },
    );
  }
}

// DELETE - 删除分类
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
        { success: false, message: "分类 ID 不能为空" },
        { status: 400 },
      );
    }

    // 检查分类是否存在
    const category = await db.fileCategory.findUnique({
      where: { id: parseInt(id) },
    });

    if (!category) {
      return NextResponse.json(
        { success: false, message: "分类不存在" },
        { status: 404 },
      );
    }

    // 检查是否有资源使用该分类
    // 暂时返回 0，因为 Resource 模型中没有 categoryId 字段
    const resourceCount = 0;

    if (resourceCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `有 ${resourceCount} 个资源正在使用该分类，无法删除`,
        },
        { status: 400 },
      );
    }

    // 检查是否有子分类
    const childCount = await db.fileCategory.count({
      where: { parentId: parseInt(id) },
    });

    if (childCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `有 ${childCount} 个子分类，请先删除或转移子分类`,
        },
        { status: 400 },
      );
    }

    // 删除分类
    await db.fileCategory.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({
      success: true,
      message: "分类删除成功",
    });
  } catch (error) {
    console.error("删除分类失败:", error);
    return NextResponse.json(
      { success: false, message: "删除分类失败" },
      { status: 500 },
    );
  }
}

// PATCH - 切换分类启用/禁用状态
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
        { success: false, message: "分类 ID 不能为空" },
        { status: 400 },
      );
    }

    // 检查分类是否存在
    const category = await db.fileCategory.findUnique({
      where: { id: parseInt(id) },
    });

    if (!category) {
      return NextResponse.json(
        { success: false, message: "分类不存在" },
        { status: 404 },
      );
    }

    // 如果要禁用，检查是否有资源在使用
    if (isActive === false) {
      // 暂时返回 0，因为 Resource 模型中没有 categoryId 字段
      const resourceCount = 0;

      if (resourceCount > 0) {
        return NextResponse.json(
          {
            success: false,
            message: `有 ${resourceCount} 个资源正在使用该分类，无法禁用`,
          },
          { status: 400 },
        );
      }
    }

    // 切换分类状态
    const updated = await db.fileCategory.update({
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
      message: isActive ? "分类已启用" : "分类已禁用",
    });
  } catch (error) {
    console.error("切换分类状态失败:", error);
    return NextResponse.json(
      { success: false, message: "切换分类状态失败" },
      { status: 500 },
    );
  }
}
