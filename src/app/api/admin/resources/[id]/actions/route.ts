import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const MAX_PINNED_COUNT = 5;
const MAX_FEATURED_COUNT = 5;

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
      case "toggleStatus": {
        const { status } = data;
        if (!["active", "inactive", "deleted"].includes(status)) {
          return NextResponse.json(
            { success: false, error: "无效的状态值" },
            { status: 400 },
          );
        }
        result = await prisma.resource.update({
          where: { id },
          data: { status },
        });
        break;
      }

      case "toggleFeatured": {
        const { isFeatured } = data;

        if (isFeatured) {
          const currentFeaturedCount = await prisma.resource.count({
            where: { isFeatured: true, status: "active" },
          });

          if (currentFeaturedCount >= MAX_FEATURED_COUNT) {
            return NextResponse.json(
              {
                success: false,
                error: `精华资源数量已达上限（${MAX_FEATURED_COUNT}条），请先取消其他精华资源`,
              },
              { status: 400 },
            );
          }
        }

        result = await prisma.resource.update({
          where: { id },
          data: { isFeatured },
        });
        break;
      }

      case "togglePinned": {
        const { isPinned } = data;

        if (isPinned) {
          const currentPinnedCount = await prisma.resource.count({
            where: { isPinned: true, status: "active" },
          });

          if (currentPinnedCount >= MAX_PINNED_COUNT) {
            return NextResponse.json(
              {
                success: false,
                error: `置顶资源数量已达上限（${MAX_PINNED_COUNT}条），请先取消其他置顶资源`,
              },
              { status: 400 },
            );
          }
        }

        result = await prisma.resource.update({
          where: { id },
          data: { isPinned },
        });
        break;
      }

      case "updateCategory": {
        const { category } = data;
        result = await prisma.resource.update({
          where: { id },
          data: { category },
        });
        break;
      }

      case "updateResource": {
        const { title, description, price, category } = data;
        result = await prisma.resource.update({
          where: { id },
          data: {
            title: title?.trim(),
            description: description?.trim(),
            price: price !== undefined ? price : undefined,
            category,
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
        totalRevenue: result.totalRevenue ? Number(result.totalRevenue) : 0,
        views: Number(result.views) || 0,
        downloads: Number(result.downloads) || 0,
        likes: Number(result.likes) || 0,
        purchases: Number(result.purchases) || 0,
        complaintCount: Number(result.complaintCount) || 0,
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
