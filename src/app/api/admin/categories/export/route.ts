import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// GET - 导出分类数据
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

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";

    const where: any = {};

    // 搜索条件
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { code: { contains: search } },
      ];
    }

    // 状态筛选
    if (status) {
      where.status = status;
    }

    // 获取所有分类（不分页）
    const categories = await db.fileCategory.findMany({
      where,
      orderBy: [{ sort: "asc" }, { createdAt: "desc" }],
    });

    // 构建分类数据
    const categoriesWithCount = categories.map((cat) => ({
      ID: cat.id,
      分类名称: cat.name,
      分类标识: cat.code,
      排序: cat.sort,
      状态: cat.isActive ? "启用" : "禁用",
      创建时间: cat.createdAt.toLocaleString("zh-CN"),
    }));

    // 生成 CSV
    const headers = [
      "ID",
      "分类名称",
      "分类标识",
      "排序",
      "状态",
      "创建时间",
    ];

    const csvRows = [headers.join(",")];

    for (const cat of categoriesWithCount) {
      const row = headers.map((header) => {
        const key = header as keyof typeof cat;
        const value = cat[key];
        // 处理包含逗号的值
        const stringValue = String(value ?? "");
        if (stringValue.includes(",") || stringValue.includes('"')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      });
      csvRows.push(row.join(","));
    }

    const csvContent = csvRows.join("\n");

    // 创建 Blob
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const buffer = Buffer.from(await blob.arrayBuffer());

    // 返回 CSV 文件
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "text/csv;charset=utf-8",
        "Content-Disposition": `attachment; filename="categories_${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("导出分类失败:", error);
    return NextResponse.json(
      { success: false, message: "导出分类失败" },
      { status: 500 },
    );
  }
}
