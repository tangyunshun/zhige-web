import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await params;
    const id = parseInt(idStr);
    const body = await request.json();
    const { title, description, price } = body;

    if (!title || title.trim() === "") {
      return NextResponse.json(
        { success: false, error: "标题不能为空" },
        { status: 400 }
      );
    }

    const updatedResource = await prisma.resource.update({
      where: { id },
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        price: price || 0,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...updatedResource,
        price: Number(updatedResource.price),
        totalRevenue: updatedResource.totalRevenue ? Number(updatedResource.totalRevenue) : 0,
        views: Number(updatedResource.views) || 0,
        downloads: Number(updatedResource.downloads) || 0,
        likes: Number(updatedResource.likes) || 0,
        purchases: Number(updatedResource.purchases) || 0,
        complaintCount: Number(updatedResource.complaintCount) || 0,
        createdAt: updatedResource.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("更新资源失败:", error);
    return NextResponse.json(
      { success: false, error: "服务器内部错误" },
      { status: 500 }
    );
  }
}
