"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// 获取当前用户的资源列表
export async function getUserResources(userId: string) {
  try {
    const resources = await prisma.resource.findMany({
      where: { userId: userId },
      orderBy: { createdAt: "desc" },
    });

    // 序列化数据，将 Decimal 转换为 number
    const serializedResources = resources.map((resource) => ({
      ...resource,
      price: Number(resource.price),
      views: Number(resource.views) || 0,
      downloads: Number(resource.downloads) || 0,
      likes: Number(resource.likes) || 0,
      purchases: Number(resource.purchases) || 0,
      complaintCount: Number(resource.complaintCount) || 0,
      totalRevenue: resource.totalRevenue ? Number(resource.totalRevenue) : 0,
      fileSize:
        typeof resource.fileSize === "object"
          ? Number(resource.fileSize)
          : resource.fileSize,
      createdAt: resource.createdAt?.toISOString() || new Date().toISOString(),
    }));

    return { success: true, data: serializedResources };
  } catch (error) {
    console.error("获取资源失败:", error);
    return { success: false, message: "数据加载失败" };
  }
}

// 创建新资源 (模拟上传后的入库)
export async function createResource(data: any) {
  try {
    // 🔥 核心修复：外键约束防御机制
    let validUserId: string | null = data.userId;
    let finalAuthorName = data.authorName || "未知作者";

    // 1. 检查传过来的 userId 在数据库里到底存不存在
    if (validUserId) {
      const user = await prisma.user.findUnique({
        where: { id: validUserId },
        include: {
          userProfile: true,
        },
      });
      if (user) {
        // 用户存在，更新authorName为用户的昵称或用户名
        finalAuthorName = user.userProfile?.nickname || user.username;
      } else {
        // 用户不存在（已删除），userId设为null
        validUserId = null;
        finalAuthorName = "特殊用户";
      }
    }

    const newResource = await prisma.resource.create({
      data: {
        title: data.title,
        description: data.description,
        fileSize: data.fileSize,
        fileType: data.fileType,
        price: Number(data.price),
        userId: validUserId, // 只在用户存在时设置userId
        authorName: finalAuthorName, // 使用最终确定的作者名
      },
    });

    // 序列化数据，将 Decimal 转换为 number
    const serializedResource = {
      ...newResource,
      price: Number(newResource.price),
      views: Number(newResource.views) || 0,
      downloads: Number(newResource.downloads) || 0,
      likes: Number(newResource.likes) || 0,
      purchases: Number(newResource.purchases) || 0,
      complaintCount: Number(newResource.complaintCount) || 0,
      totalRevenue: newResource.totalRevenue
        ? Number(newResource.totalRevenue)
        : 0,
      createdAt:
        newResource.createdAt?.toISOString() || new Date().toISOString(),
    };

    // 刷新页面数据
    revalidatePath("/dashboard/resources");
    return { success: true, data: serializedResource };
  } catch (error) {
    console.error("创建资源失败:", error);
    return { success: false, message: "创建失败" };
  }
}
