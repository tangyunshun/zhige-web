import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const search = searchParams.get("search") || "";
    const fileType = searchParams.get("fileType") || "";
    const category = searchParams.get("category") || "";
    const status = searchParams.get("status") || "";
    const price = searchParams.get("price") || "";
    const date = searchParams.get("date") || "";
    const sortBy = searchParams.get("sortBy") || "created_at";
    const sortOrder = searchParams.get("sortOrder") || "desc";

    const skip = (page - 1) * pageSize;

    const where: any = {};
    const conditions: any[] = [];

    // 资源列表只显示已审核通过的资源（status = 'approved'）
    // 包括已上架和已下架的资源
    // 待审核的资源（status = 'pending'）在文件审核页面显示
    where.status = "approved";

    if (search) {
      conditions.push({
        OR: [
          { title: { contains: search } },
          { authorName: { contains: search } },
          { description: { contains: search } },
        ],
      });
    }

    if (fileType) {
      const fileTypeLower = fileType.toLowerCase();

      // 使用 MIME 类型前缀匹配，更精确
      const typePatterns: { [key: string]: string[] } = {
        pdf: ["application/pdf"],
        doc: [
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml",
        ],
        xls: [
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.spreadsheetml",
        ],
        ppt: [
          "application/vnd.ms-powerpoint",
          "application/vnd.openxmlformats-officedocument.presentationml",
        ],
        jpg: ["image/"],
        mp4: ["video/"],
        mp3: ["audio/"],
        zip: [
          "application/zip",
          "application/x-rar",
          "application/x-7z",
          "application/x-tar",
          "application/gzip",
        ],
      };

      const patterns = typePatterns[fileTypeLower];
      if (patterns) {
        conditions.push({
          OR: patterns.map((pattern) => ({
            fileType: { startsWith: pattern },
          })),
        });
      } else {
        conditions.push({
          fileType: { contains: fileType },
        });
      }
    }

    if (conditions.length > 0) {
      where.AND = conditions;
    }

    if (category) {
      where.category = category;
    }

    if (status) {
      where.status = status;
    }

    if (price) {
      switch (price) {
        case "free":
          where.price = 0;
          break;
        case "paid":
          where.price = { gt: 0 };
          break;
        case "0-10":
          where.price = { gte: 0, lte: 10 };
          break;
        case "10-50":
          where.price = { gt: 10, lte: 50 };
          break;
        case "50-100":
          where.price = { gt: 50, lte: 100 };
          break;
        case "100+":
          where.price = { gt: 100 };
          break;
      }
    }

    if (date) {
      // 检查是否是日期范围格式（YYYY-MM-DD,YYYY-MM-DD）
      if (date.includes(",")) {
        const [startDateStr, endDateStr] = date.split(",");
        const startDate = new Date(startDateStr);
        const endDate = new Date(endDateStr);

        // 确保日期有效
        if (!isNaN(startDate.getTime()) && !isNaN(endDate.getTime())) {
          // 设置结束日期为当天的23:59:59
          endDate.setHours(23, 59, 59, 999);
          where.createdAt = {
            gte: startDate,
            lte: endDate,
          };
        }
      } else {
        // 处理预设的时间范围
        const now = new Date();
        let startDate: Date;
        switch (date) {
          case "today":
            startDate = new Date(now.setHours(0, 0, 0, 0));
            break;
          case "week":
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case "month":
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            break;
          case "quarter":
            startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
            break;
          case "year":
            startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
            break;
          default:
            startDate = new Date(0);
        }
        where.createdAt = { gte: startDate };
      }
    }

    const validSortFields = [
      "createdAt",
      "views",
      "downloads",
      "likes",
      "purchases",
      "price",
      "totalRevenue",
    ];
    const orderByField = validSortFields.includes(sortBy)
      ? sortBy
      : "createdAt";
    const orderByOrder = sortOrder === "asc" ? "asc" : "desc";

    let orderBy: any;
    try {
      orderBy = { [orderByField]: orderByOrder };
    } catch {
      orderBy = { created_at: "desc" };
    }

    const [resources, total, stats] = await Promise.all([
      prisma.resource.findMany({
        where,
        skip,
        take: pageSize,
        orderBy,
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
      prisma.resource.aggregate({
        where, // 使用相同的 where 条件
        _sum: {
          views: true,
          downloads: true,
          purchases: true,
        },
        _count: {
          id: true,
        },
      }),
    ]);

    console.log("[资源列表 API] 查询条件:", JSON.stringify(where));
    console.log("[资源列表 API] 查询到的资源数量:", resources.length);
    console.log("[资源列表 API] 总资源数:", total);
    console.log("[资源列表 API] 统计数据:", stats);

    const serializedResources = resources.map((resource: any) => ({
      ...resource,
      price: Number(resource.price),
      totalRevenue: resource.total_revenue ? Number(resource.total_revenue) : 0,
      views: Number(resource.views) || 0,
      downloads: Number(resource.downloads) || 0,
      likes: Number(resource.likes) || 0,
      purchases: Number(resource.purchases) || 0,
      complaintCount: Number(resource.complaint_count) || 0,
      // 将数据库的 status 映射为前端期望的格式
      // approved + isPublished=true => active（已上架）
      // approved + isPublished=false => inactive（已下架）
      // pending => pending（待审核）
      status:
        resource.status === "approved"
          ? resource.isPublished
            ? "active"
            : "inactive"
          : resource.status,
      isFeatured: resource.is_featured || false,
      isPinned: resource.is_pinned || false,
      category: resource.category || null,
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
        stats: {
          total: stats._count.id,
          totalViews: Number(stats._sum.views) || 0,
          totalDownloads: Number(stats._sum.downloads) || 0,
          totalPurchases: Number(stats._sum.purchases) || 0,
          totalRevenue: 0,
        },
      },
    });
  } catch (error) {
    console.error("获取资源列表失败:", error);
    console.error("错误堆栈:", error instanceof Error ? error.stack : "N/A");
    return NextResponse.json(
      {
        success: false,
        error:
          "服务器内部错误：" +
          (error instanceof Error ? error.message : String(error)),
      },
      { status: 500 },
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
        { status: 400 },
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
      { status: 500 },
    );
  }
}
