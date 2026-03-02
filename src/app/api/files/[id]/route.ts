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

    // 始终优先通过 authorName 查找用户，确保同一个作者名显示相同的头像
    let authorUser = file.user;

    if (file.authorName) {
      console.log("开始通过 authorName 查找用户:", file.authorName);
      // 尝试通过 authorName 查找所有匹配的用户
      const foundUsers = await prisma.user.findMany({
        where: {
          OR: [
            { username: file.authorName },
            { userProfile: { nickname: file.authorName } },
          ],
        },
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
      });
      console.log("查找结果:", foundUsers);

      // 优先选择有真实头像的用户（非空且非默认dicebear）
      if (foundUsers.length > 0) {
        // 先找有真实头像的用户
        const userWithRealAvatar = foundUsers.find((u) => {
          const avatar = u.userProfile?.avatar;
          return avatar && !avatar.includes("dicebear");
        });

        // 如果有真实头像的用户，使用它；否则使用第一个
        authorUser = userWithRealAvatar || foundUsers[0];
        console.log("选择的用户:", authorUser);
      }
    } else if (!authorUser) {
      // 如果没有 authorName 且 file.user 为 null，则使用 file.user
      console.log("没有 authorName，使用 file.user");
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
    } else if (file.authorName) {
      // 如果没有 userId，尝试用 authorName 查找
      authorOtherResources = await prisma.resource.findMany({
        where: {
          authorName: file.authorName,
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
    // 先收集所有唯一的作者名
    const uniqueAuthorNames = [
      ...new Set(relatedFiles.map((f) => f.authorName).filter(Boolean)),
    ];

    // 批量查询所有作者信息，优先选择有真实头像的用户
    const authorCache = new Map();
    for (const authorName of uniqueAuthorNames) {
      const users = await prisma.user.findMany({
        where: {
          OR: [
            { username: authorName },
            { userProfile: { nickname: authorName } },
          ],
        },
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

      // 优先选择有真实头像的用户
      const userWithRealAvatar = users.find((u) => {
        const avatar = u.userProfile?.avatar;
        return avatar && !avatar.includes("dicebear");
      });

      authorCache.set(authorName, userWithRealAvatar || users[0]);
    }

    const relatedFilesWithAuthor = await Promise.all(
      relatedFiles.map(async (item) => {
        // 从缓存获取作者信息
        let author = item.authorName ? authorCache.get(item.authorName) : null;

        // 如果缓存中没有且userId存在，尝试通过userId查找
        if (!author && item.userId) {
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

        return {
          id: item.id,
          title: item.title,
          description: item.description,
          price: Number(item.price),
          views: Number(item.views) || 0,
          downloads: Number(item.downloads) || 0,
          authorName: item.authorName,
          createdAt: item.createdAt.toISOString(),
          fileType: item.fileType,
          fileSize:
            typeof item.fileSize === "object"
              ? Number(item.fileSize)
              : item.fileSize || "未知",
          author: author || {
            id: "unknown",
            userProfile: {
              nickname: item.authorName || "未知作者",
              avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(item.authorName || "default")}&backgroundColor=b6e3f4`,
            },
          },
        };
      }),
    );

    // 使用 authorUser 的 ID 进行统计（如果 file.userId 为 null，使用通过 authorName 找到的用户ID）
    const authorId = authorUser?.id || file.userId;

    // 计算作者的资源数量
    let authorResourcesCount = 0;
    if (file.authorName) {
      // 优先通过 authorName 统计（因为数据库中 userId 可能为 null）
      authorResourcesCount = await prisma.resource.count({
        where: {
          authorName: file.authorName,
        },
      });
      console.log(
        "通过 authorName 统计资源数:",
        file.authorName,
        authorResourcesCount,
      );
    } else if (authorId) {
      // 如果没有 authorName，通过 userId 统计
      authorResourcesCount = await prisma.resource.count({
        where: {
          userId: authorId,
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
    if (file.authorName) {
      const authorStats = await prisma.resource.aggregate({
        where: {
          authorName: file.authorName,
        },
        _sum: {
          downloads: true,
        },
      });
      authorTotalDownloads = authorStats._sum.downloads || 0;
    } else if (authorId) {
      const authorStats = await prisma.resource.aggregate({
        where: {
          userId: authorId,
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
      likes: file.likes || 0,
      favorites: file.favorites || 0,
      shares: file.shares || 0,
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
        // 处理头像：如果数据库头像为空或是默认dicebear，使用基于作者名的头像
        avatar: (() => {
          const dbAvatar = authorUser?.userProfile?.avatar;
          const authorBasedAvatar = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(file.authorName || "default")}&backgroundColor=b6e3f4`;
          if (!dbAvatar) return authorBasedAvatar;
          if (
            dbAvatar.includes("dicebear") &&
            dbAvatar.includes("seed=default")
          )
            return authorBasedAvatar;
          return dbAvatar;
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
        const dbAvatar = item.author?.userProfile?.avatar;
        // 生成基于作者名的默认头像
        const authorBasedAvatar = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(item.authorName || "default")}&backgroundColor=b6e3f4`;

        // 判断数据库头像是否有效：
        // 1. 如果数据库头像为空，使用基于作者名的头像
        // 2. 如果数据库头像是 dicebear 且包含 seed=default，替换为基于作者名的头像
        // 3. 其他情况使用数据库头像
        let authorAvatar;
        if (!dbAvatar) {
          authorAvatar = authorBasedAvatar;
        } else if (
          dbAvatar.includes("dicebear") &&
          dbAvatar.includes("seed=default")
        ) {
          authorAvatar = authorBasedAvatar;
        } else {
          authorAvatar = dbAvatar;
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
            avatar: authorAvatar,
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
