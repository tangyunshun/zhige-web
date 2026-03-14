import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const search = searchParams.get("search") || "";
    const fileType = searchParams.get("fileType") || "";
    const status = searchParams.get("status") || "";

    const skip = (page - 1) * pageSize;

    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { authorName: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (fileType) {
      where.fileType = fileType;
    }

    const [resources, total] = await Promise.all([
      prisma.resource.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              userProfile: {
                select: {
                  nickname: true,
                  avatar: true,
                },
              },
            },
          },
        },
      }),
      prisma.resource.count({ where }),
    ]);

    const serializedResources = resources.map((resource) => ({
      ...resource,
      price: Number(resource.price),
      views: Number(resource.views) || 0,
      downloads: Number(resource.downloads) || 0,
      likes: Number(resource.likes) || 0,
      purchases: Number(resource.purchases) || 0,
      createdAt: resource.createdAt.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      data: {
        list: serializedResources,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("获取资源列表失败:", error);
    return NextResponse.json(
      { success: false, error: "服务器内部错误" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "缺少资源ID" },
        { status: 400 }
      );
    }

    await prisma.resource.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({
      success: true,
      message: "资源已删除",
    });
  } catch (error) {
    console.error("删除资源失败:", error);
    return NextResponse.json(
      { success: false, error: "删除资源失败" },
      { status: 500 }
    );
  }
}
