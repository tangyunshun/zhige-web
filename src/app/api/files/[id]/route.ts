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
      return NextResponse.json({ error: "缺少ID参数" }, { status: 400 });
    }

    const resourceId = parseInt(id);
    if (isNaN(resourceId)) {
      return NextResponse.json({ error: "无效的ID参数" }, { status: 400 });
    }

    // 获取当前用户ID（从请求头或cookie中）
    const currentUserId = request.headers.get("x-user-id") || null;

    // ==================== 1. 查询资源主体（保留原有逻辑）====================
    const file = await prisma.resource.findUnique({
      where: {
        id: resourceId,
      },
      include: {
        user: {
          select: {
            id: true,
            userProfile: {
              select: {
                nickname: true,
                avatar: true,
                bio: true,
              },
            },
          },
        },
      },
    });

    if (!file) {
      return NextResponse.json({ error: "文件不存在" }, { status: 404 });
    }

    // 调试日志
    console.log("文件详情查询结果:", {
      fileId: file.id,
      userId: file.userId,
      authorName: file.authorName,
      hasUser: !!file.user,
      hasUserProfile: !!file.user?.userProfile,
      avatar: file.user?.userProfile?.avatar,
    });

    // 只通过userId关联获取用户信息
    const authorUser = file.user;

    if (authorUser) {
      console.log("使用通过userId关联的用户:", authorUser);
    }

    // ==================== 2. 查询作者的其他资源（新逻辑）====================
    // 规则：查询 userId 等于当前资源 userId 的数据
    // 排除：不能包含当前请求的 resourceId
    // 排序：按 downloads (下载量) 倒序，其次 views (浏览量) 倒序
    // 数量：取前 3 条
    let authorOtherResources: any[] = [];
    if (file.userId) {
      authorOtherResources = await prisma.resource.findMany({
        where: {
          userId: file.userId,
          NOT: { id: resourceId },
        },
        take: 3,
        orderBy: [
          { downloads: "desc" },
          { views: "desc" },
        ],
        select: {
          id: true,
          title: true,
          views: true,
          downloads: true,
          price: true,
          createdAt: true,
        },
      });
    }

    // ==================== 3. 查询相似推荐（新逻辑）====================
    // 规则：使用 OR 条件进行混合匹配（匹配相同的 fileType，或者标题中包含当前标题的前 4 个字符）
    // 排除：不能包含当前请求的 resourceId
    // 排序：按 downloads 倒序，其次 views 倒序
    // 数量：取前 3 条
    // 包含关系：必须 include 关联的 user 和 userProfile
    const currentFileType = file.fileType;
    const currentTitlePrefix = file.title?.substring(0, 4) || "";

    const relatedFiles = await prisma.resource.findMany({
      where: {
        NOT: { id: resourceId },
        OR: [
          { fileType: currentFileType },
          { title: { contains: currentTitlePrefix } },
        ],
      },
      take: 3,
      orderBy: [
        { downloads: "desc" },
        { views: "desc" },
      ],
      include: {
        user: {
          select: {
            id: true,
            userProfile: {
              select: {
                nickname: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    // 格式化相似推荐数据
    const relatedFilesFormatted = relatedFiles.map((item) => {
      // 处理头像：优先使用用户ID作为seed，确保同一用户的默认头像一致
      let authorAvatar = null;
      if (item.user?.userProfile?.avatar) {
        authorAvatar = item.user.userProfile.avatar;
      } else {
        const seed = item.user?.id || item.authorName || "default";
        authorAvatar = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4`;
      }

      // 处理作者名称：优先使用用户的昵称，否则使用数据库中的authorName
      let authorName = item.authorName;
      if (item.user?.userProfile?.nickname) {
        authorName = item.user.userProfile.nickname;
      }

      return {
        id: item.id,
        title: item.title,
        downloads: item.downloads || 0,
        views: item.views || 0,
        price: Number(item.price),
        createdAt: item.createdAt
          ? new Date(item.createdAt).toISOString()
          : new Date().toISOString(),
        author: {
          id: item.user?.id || "unknown",
          nickname: authorName || "未知作者",
          avatar: authorAvatar,
        },
      };
    });

    // ==================== 4. 保留原有作者统计逻辑 ====================
    // 使用 authorUser 的 ID 进行统计
    const authorId = authorUser?.id || file.userId;

    // 计算作者的资源数量
    let authorResourcesCount = 0;
    if (file.userId) {
      authorResourcesCount = await prisma.resource.count({
        where: {
          userId: file.userId,
        },
      });
    }

    // 查询作者粉丝数
    let authorFollowersCount = 0;
    let isFollowing = false;
    if (authorId) {
      authorFollowersCount = await prisma.follow.count({
        where: {
          followingId: authorId,
        },
      });

      // 检查当前用户是否已关注该作者
      if (currentUserId) {
        const followRecord = await prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: currentUserId,
              followingId: authorId,
            },
          },
        });
        isFollowing = !!followRecord;
      }
    }

    // 查询作者的总下载量
    let authorTotalDownloads = 0;
    if (file.userId) {
      const authorStats = await prisma.resource.aggregate({
        where: {
          userId: file.userId,
        },
        _sum: {
          downloads: true,
        },
      });
      authorTotalDownloads = authorStats._sum.downloads || 0;
    }

    // ==================== 5. 保留原有评分逻辑 ====================
    // 查询该资源的评分信息
    const resourceRatings = await prisma.resourceRating.findMany({
      where: { resourceId: String(file.id) },
    });
    const resourceAverageRating =
      resourceRatings.length > 0
        ? Number(
            (
              resourceRatings.reduce((sum, r) => sum + r.score, 0) /
              resourceRatings.length
            ).toFixed(1),
          )
        : 0;
    const resourceTotalRatings = resourceRatings.length;
    const userResourceRating = currentUserId
      ? resourceRatings.find((r) => r.userId === currentUserId)?.score || null
      : null;

    // 查询该作者的评分信息
    let authorAverageRating = 0;
    let authorTotalRatings = 0;
    let userAuthorRating = null;
    if (authorId) {
      const authorRatings = await prisma.authorRating.findMany({
        where: { authorId },
      });
      authorAverageRating =
        authorRatings.length > 0
          ? Number(
              (
                authorRatings.reduce((sum, r) => sum + r.score, 0) /
                authorRatings.length
              ).toFixed(1),
            )
          : 0;
      authorTotalRatings = authorRatings.length;
      userAuthorRating = currentUserId
        ? authorRatings.find((r) => r.userId === currentUserId)?.score || null
        : null;
    }

    // ==================== 6. 构造返回数据（保留原有结构）====================
    const resourceData = {
      id: file.id,
      title: file.title,
      category: "其他",
      description: file.description || "暂无描述",
      price: Number(file.price),
      currencyType: file.currencyType || "points",
      rating: resourceAverageRating,
      reviewsCount: resourceTotalRatings,
      userRating: userResourceRating,
      views: file.views || 0,
      downloads: file.downloads || 0,
      likes: file.likes || 0,
      fileType: file.fileType || "文件",
      fileSize: file.fileSize || "未知",
      totalPages: 1,
      fileUrl: file.fileUrl || `/api/files/${file.id}/download`,
      createdAt: file.createdAt
        ? new Date(file.createdAt).toISOString()
        : new Date().toISOString(),
      tags: file.tags || [],
      author: {
        id: authorUser?.id || "unknown",
        nickname:
          authorUser?.userProfile?.nickname || file.authorName || "未知作者",
        avatar: (() => {
          if (authorUser?.userProfile?.avatar) {
            return authorUser.userProfile.avatar;
          }
          const seed = authorUser?.id || file.authorName || "default";
          return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4`;
        })(),
        bio: authorUser?.userProfile?.bio || "知识分享者",
        resourcesCount: authorResourcesCount,
        followersCount: authorFollowersCount,
        totalDownloads: authorTotalDownloads,
        rating: authorAverageRating,
        reviewsCount: authorTotalRatings,
        userRating: userAuthorRating,
        isFollowing: isFollowing,
      },
      // 查询A：作者的其他资源
      authorResources: authorOtherResources.map((item) => ({
        id: item.id,
        title: item.title,
        views: item.views || 0,
        downloads: item.downloads || 0,
        price: Number(item.price),
        createdAt: item.createdAt
          ? new Date(item.createdAt).toISOString()
          : new Date().toISOString(),
      })),
      // 查询B：相似推荐
      related: relatedFilesFormatted,
    };

    return NextResponse.json(resourceData);
  } catch (error) {
    console.error("获取文件详情失败:", error);
    const errorMessage = error instanceof Error ? error.message : "未知错误";
    return NextResponse.json(
      { error: "服务器内部错误", details: errorMessage },
      { status: 500 },
    );
  }
}
