import { NextRequest, NextResponse } from "next/server";

// GET - 测试 API 端点
export async function GET(request: NextRequest) {
  try {
    console.log("测试 API 端点被调用");
    // 返回静态分类列表
    return NextResponse.json({
      success: true,
      data: [
        {
          id: "1",
          name: "测试分类 1",
          slug: "test-category-1",
          description: "测试分类 1 描述",
          icon: "folder",
          sortOrder: 1,
          isActive: true,
          parentId: null,
          resourceCount: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          hasChildren: false
        },
        {
          id: "2",
          name: "测试分类 2",
          slug: "test-category-2",
          description: "测试分类 2 描述",
          icon: "file",
          sortOrder: 2,
          isActive: true,
          parentId: null,
          resourceCount: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          hasChildren: false
        }
      ],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 2,
        totalPages: 1
      }
    });
  } catch (error) {
    console.error("测试 API 端点失败:", error);
    return NextResponse.json(
      { success: false, message: "测试 API 端点失败" },
      { status: 500 }
    );
  }
}