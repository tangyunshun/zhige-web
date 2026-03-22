import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";

// 获取所有模块和分类
export async function GET(request: NextRequest) {
  try {
    const permissionResult = await requireAnyPermission([
      PERMISSIONS.PERMISSION.LIST,
      PERMISSIONS.ADMIN.ACCESS,
    ]);

    if (!permissionResult.authorized) {
      return NextResponse.json(
        { success: false, error: permissionResult.error },
        { status: permissionResult.status },
      );
    }

    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("includeInactive") === "true";

    // 获取所有分类（一级分类）
    const categories = await db.permissionCategory.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        modules: {
          where: includeInactive ? {} : { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    // 格式化为映射对象
    const categoryMap: Record<string, string> = {};
    const moduleMap: Record<string, string> = {};
    const subCategoryMap: Record<string, Record<string, string>> = {};

    categories.forEach((category) => {
      categoryMap[category.categoryId] = category.name;
      subCategoryMap[category.categoryId] = {};

      category.modules.forEach((module) => {
        moduleMap[module.moduleId] = module.name;
        subCategoryMap[category.categoryId][module.moduleId] = module.name;
      });
    });

    return NextResponse.json({
      success: true,
      data: {
        categories,
        categoryMap,
        moduleMap,
        subCategoryMap,
      },
    });
  } catch (error) {
    console.error("获取权限模块数据失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: `获取权限模块数据失败: ${error instanceof Error ? error.message : String(error)}`,
      },
      { status: 500 },
    );
  }
}
