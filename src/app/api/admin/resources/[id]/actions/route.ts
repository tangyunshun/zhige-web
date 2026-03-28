import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: idStr } = await params;
    const id = parseInt(idStr);
    const body = await request.json();
    const { action, data } = body;

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { success: false, error: "无效的资源ID" },
        { status: 400 },
      );
    }

    let result;

    switch (action) {
      case "updateResource": {
        const { title, description, price } = data;
        result = await prisma.resource.update({
          where: { id },
          data: {
            title: title?.trim(),
            description: description?.trim(),
            price: price !== undefined ? price : undefined,
          },
        });
        break;
      }

      default:
        return NextResponse.json(
          { success: false, error: "无效的操作" },
          { status: 400 },
        );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...result,
        price: Number(result.price),
        views: Number(result.views) || 0,
        downloads: Number(result.downloads) || 0,
        likes: Number(result.likes) || 0,
        purchases: Number(result.purchases) || 0,
        createdAt: result.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("资源操作失败:", error);
    return NextResponse.json(
      { success: false, error: "操作失败" },
      { status: 500 },
    );
  }
}
