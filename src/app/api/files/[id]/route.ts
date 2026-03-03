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

    // 从数据库查询文件详情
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

    // 计算文件大小的可读格式
    const formatFileSize = (bytes: number) => {
      if (bytes === 0) return "0 B";
      const k = 1024;
      const sizes = ["B", "KB", "MB", "GB"];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
    };

    // 查询该作者的其他资源（排除当前文件，取前10个）
    let authorOtherResources: any[] = [];
    if (file.userId) {
      authorOtherResources = await prisma.resource.findMany({
        where: {
          userId: file.userId,
          NOT: { id: resourceId },
        },
        take: 10,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          price: true,
          downloads: true,
          views: true,
          createdAt: true,
        },
      });
    }

    // 查询相似推荐（根据下载量排序，取前5个，排除当前文件）
    const relatedFiles = await prisma.resource.findMany({
      where: {
        NOT: { id: resourceId },
      },
      take: 5,
      orderBy: { downloads: "desc" },
    });

    // 为每个相关推荐资源查找作者信息
    const relatedFilesWithAuthor = await Promise.all(
      relatedFiles.map(async (item) => {
        // 只通过 userId 查找用户
        let author = null;
        if (item.userId) {
          author = await prisma.user.findUnique({
            where: { id: item.userId },
            select: {
              id: true,
              userProfile: {
                select: {
                  nickname: true,
                  avatar: true,
                },
              },
            },
          });
        }

        // 处理头像：优先使用用户ID作为seed，确保同一用户的默认头像一致
        let authorAvatar = null;
        if (author?.userProfile?.avatar) {
          authorAvatar = author.userProfile.avatar;
        } else {
          // 优先使用用户ID作为seed
          const seed = author?.id || item.authorName || "default";
          authorAvatar = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4`;
        }

        // 处理作者名称：优先使用用户的昵称，否则使用数据库中的authorName
        let authorName = item.authorName;
        if (author?.userProfile?.nickname) {
          authorName = author.userProfile.nickname;
        }

        return {
          id: item.id,
          title: item.title,
          description: item.description,
          price: Number(item.price),
          views: Number(item.views) || 0,
          downloads: Number(item.downloads) || 0,
          authorName: authorName,
          createdAt: item.createdAt.toISOString(),
          fileType: item.fileType,
          fileSize:
            typeof item.fileSize === "object"
              ? Number(item.fileSize)
              : item.fileSize || "未知",
          author: author || {
            id: "unknown",
            userProfile: {
              nickname: authorName || "未知作者",
              avatar: authorAvatar,
            },
          },
        };
      }),
    );

    // 使用 authorUser 的 ID 进行统计（如果 file.userId 为 null，使用通过 authorName 找到的用户ID）
    const authorId = authorUser?.id || file.userId;

    // 计算作者的资源数量
    let authorResourcesCount = 0;
    if (file.userId) {
      // 通过 userId 统计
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

    // 构造返回数据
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
      fileType: file.fileType || "文件",
      fileSize: file.fileSize || "未知",
      totalPages: 1,
      fileUrl: file.fileUrl || `/api/files/${file.id}/download`,
      createdAt: file.createdAt.toISOString(),
      tags: file.tags || [],
      author: {
        id: authorUser?.id || "unknown",
        nickname:
          authorUser?.userProfile?.nickname || file.authorName || "未知作者",
        // 处理头像：如果有用户信息，使用用户的头像；否则使用基于用户ID的默认头像
        avatar: (() => {
          if (authorUser?.userProfile?.avatar) {
            return authorUser.userProfile.avatar;
          }
          // 优先使用用户ID作为seed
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
      authorResources: authorOtherResources.map((item) => ({
        id: item.id,
        title: item.title,
        downloads: item.downloads || 0,
        views: item.views || 0,
        price: Number(item.price),
        createdAt: item.createdAt.toISOString(),
      })),
      related: relatedFilesWithAuthor.map((item) => {
        // 处理头像：优先使用用户ID作为seed
        let relatedAvatar = null;
        if (item.author?.userProfile?.avatar) {
          relatedAvatar = item.author.userProfile.avatar;
        } else {
          const seed = item.author?.id || item.authorName || "default";
          relatedAvatar = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4`;
        }
        return {
          id: item.id,
          title: item.title,
          downloads: item.downloads || 0,
          views: item.views || 0,
          price: Number(item.price),
          author: {
            id: item.author?.id || "unknown",
            nickname:
              item.author?.userProfile?.nickname ||
              item.authorName ||
              "未知作者",
            avatar: relatedAvatar,
          },
        };
      }),
    };

    return NextResponse.json(resourceData);
  } catch (error) {
    console.error("获取文件详情失败:", error);
    return NextResponse.json({ error: "服务器内部错误" }, { status: 500 });
  }
}
