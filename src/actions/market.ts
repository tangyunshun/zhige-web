"use server";

import { prisma } from "@/lib/prisma";

export async function getResourcesAction(
  keyword?: string,
  filterType?: string,
) {
  try {
    // 构建查询条件
    const whereClause: any = {};

    // 搜索词过滤
    if (keyword && keyword.trim() !== "") {
      whereClause.title = { contains: keyword };
    }

    // 分类过滤逻辑 (基于 price)
    if (filterType === "free") {
      whereClause.price = 0;
    } else if (filterType === "premium") {
      whereClause.price = { gt: 0 };
    }

    // 查询数据库
    const resources = await prisma.resource.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            userProfile: { select: { nickname: true, avatar: true } },
          },
        },
      },
    });

    // 收集所有唯一的作者名
    const uniqueAuthorNames = [...new Set(resources.map(r => r.authorName).filter(Boolean))];
    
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
          username: true,
          userProfile: {
            select: {
              nickname: true,
              avatar: true,
            },
          },
        },
      });
      
      // 优先选择有真实头像的用户（非空且非默认dicebear）
      const userWithRealAvatar = users.find(u => {
        const avatar = u.userProfile?.avatar;
        return avatar && !avatar.includes('dicebear');
      });
      
      authorCache.set(authorName, userWithRealAvatar || users[0]);
    }

    // 序列化数据，将 Decimal 转换为 number
    const serializedResources = resources.map((resource) => {
      // 优先使用缓存中的作者信息（通过authorName查找）
      const cachedAuthor = resource.authorName ? authorCache.get(resource.authorName) : null;
      
      return {
        ...resource,
        price: Number(resource.price),
        views: Number(resource.views) || 0,
        downloads: Number(resource.downloads) || 0,
        fileSize:
          typeof resource.fileSize === "object"
            ? Number(resource.fileSize)
            : resource.fileSize || "未知",
        // 优先使用缓存的作者信息，其次使用resource.user
        user: cachedAuthor || resource.user,
      };
    });

    // 打印资源数据，查看用户信息
    console.log("Resources with user data:", serializedResources);

    return { success: true, data: serializedResources };
  } catch (error) {
    console.error("获取文库资源失败:", error);
    return { success: false, message: "获取数据失败", data: [] };
  }
}

// 获取资源详情
export async function getResourceDetailAction(resourceId: number) {
  try {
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
              },
            },
          },
        },
      },
    });

    if (!file) {
      return { success: false, message: "文件不存在", data: null };
    }

    // 生成相关推荐（根据下载量排序，取前3个）
    const relatedFiles = await prisma.resource.findMany({
      where: {
        NOT: { id: resourceId },
      },
      take: 3,
      orderBy: { downloads: "desc" },
      select: {
        id: true,
        title: true,
        price: true,
        downloads: true,
      },
    });

    // 计算作者的资源数量
    let authorResourcesCount = 0;
    if (file.userId) {
      authorResourcesCount = await prisma.resource.count({
        where: {
          userId: file.userId,
        },
      });
    } else if (file.authorName) {
      // 根据 authorName 计算资源数量
      authorResourcesCount = await prisma.resource.count({
        where: {
          authorName: file.authorName,
        },
      });
    }

    // 获取作者信息，优先从 userProfile 中获取
    let authorId = file.user?.id || "unknown";
    let authorNickname = file.authorName || "未知作者";
    // 使用固定默认头像，不从数据库则使用默认
    let authorAvatar =
      "https://api.dicebear.com/9.x/avataaars/svg?seed=default&backgroundColor=b6e3f4";

    // 如果有用户关联，优先使用用户信息
    if (file.user) {
      if (file.user.userProfile) {
        authorNickname = file.user.userProfile.nickname || authorNickname;
        if (file.user.userProfile.avatar) {
          authorAvatar = file.user.userProfile.avatar;
        }
      }
      authorId = file.user.id;
    } else if (file.authorName) {
      // 如果没有用户关联但有 authorName，尝试通过 username 或昵称查找用户
      const userByUsername = await prisma.user.findFirst({
        where: {
          OR: [
            { username: file.authorName },
            { userProfile: { nickname: file.authorName } },
          ],
        },
        include: {
          userProfile: true,
        },
      });

      if (userByUsername) {
        authorId = userByUsername.id;
        authorNickname =
          userByUsername.userProfile?.nickname || file.authorName;
        if (userByUsername.userProfile?.avatar) {
          authorAvatar = userByUsername.userProfile.avatar;
        }
      }
    }

    // 构造返回数据
    const resourceData = {
      id: file.id,
      title: file.title,
      category: "其他", // Resource model doesn't have category field
      description: file.description || "暂无描述",
      price: Number(file.price),
      rating: 0, // Resource model doesn't have rating field
      reviewsCount: 0, // Resource model doesn't have reviewsCount field
      views: Number(file.views) || 0,
      downloads: Number(file.downloads) || 0,
      fileType: file.fileType || "文件",
      fileSize:
        typeof file.fileSize === "object"
          ? Number(file.fileSize)
          : file.fileSize || "未知",
      totalPages: 1, // Resource model doesn't have totalPages field
      // 使用数据库中的 fileUrl 字段，如果不存在则使用下载端点
      fileUrl: file.fileUrl || `/api/files/${file.id}/download`,
      // 为文件预览提供直接的文件 URL（如果存在）
      previewUrl: file.fileUrl,
      createdAt: file.createdAt.toISOString(),
      author: {
        id: authorId,
        nickname: authorNickname,
        avatar: authorAvatar,
        title: "作者",
        resourcesCount: Number(authorResourcesCount),
        followersCount: 0, // Resource model doesn't have followersCount field
        isFollowing: false,
      },
      related: relatedFiles.map((item) => ({
        id: item.id,
        title: item.title,
        downloads: Number(item.downloads) || 0,
        price: Number(item.price),
      })),
    };

    console.log("返回资源数据:", {
      id: file.id,
      fileUrl: file.fileUrl,
      previewUrl: resourceData.previewUrl,
    });

    return { success: true, data: resourceData };
  } catch (error) {
    console.error("获取资源详情失败:", error);
    return { success: false, message: "获取数据失败", data: null };
  }
}
