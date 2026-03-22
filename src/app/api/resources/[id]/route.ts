import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // 解包params
    const resolvedParams = await params;
    const { id } = resolvedParams;

    // 验证ID
    if (!id) {
      return NextResponse.json(
        { success: false, error: "缺少ID参数" },
        { status: 400 },
      );
    }

    const resourceId = parseInt(id);
    if (isNaN(resourceId)) {
      return NextResponse.json(
        { success: false, error: "无效的ID参数" },
        { status: 400 },
      );
    }

    // 从数据库查询资源详情
    const resource = await prisma.resource.findUnique({
      where: {
        id: resourceId,
      },
    });

    if (!resource) {
      return NextResponse.json(
        { success: false, error: "资源不存在" },
        { status: 404 },
      );
    }

    // 序列化数据，将 Decimal 转换为 number
    const serializedResource = {
      ...resource,
      price: Number(resource.price),
      totalRevenue: resource.totalRevenue ? Number(resource.totalRevenue) : 0,
      views: Number(resource.views) || 0,
      downloads: Number(resource.downloads) || 0,
      likes: Number(resource.likes) || 0,
      purchases: Number(resource.purchases) || 0,
      complaintCount: Number(resource.complaintCount) || 0,
      fileSize:
        typeof resource.fileSize === "object"
          ? Number(resource.fileSize)
          : resource.fileSize || "未知",
      createdAt: resource.createdAt.toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: serializedResource,
    });
  } catch (error) {
    console.error("查询资源失败:", error);
    return NextResponse.json(
      { success: false, error: "服务器内部错误" },
      { status: 500 },
    );
  }
}
