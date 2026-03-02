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
      fileSize:
        typeof resource.fileSize === "object"
          ? Number(resource.fileSize)
          : resource.fileSize,
      createdAt: resource.createdAt?.toISOString() || new Date().toISOString(),
      updatedAt: resource.updatedAt?.toISOString() || new Date().toISOString(),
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
    const newResource = await prisma.resource.create({
      data: {
        title: data.title,
        description: data.description,
        fileSize: data.fileSize,
        fileType: data.fileType,
        price: Number(data.price),
        userId: data.userId, // 这里需要传入真实的用户ID
        authorName: "未知作者", // 添加作者名称
      },
    });

    // 序列化数据，将 Decimal 转换为 number
    const serializedResource = {
      ...newResource,
      price: Number(newResource.price),
      views: Number(newResource.views) || 0,
      downloads: Number(newResource.downloads) || 0,
      createdAt:
        newResource.createdAt?.toISOString() || new Date().toISOString(),
      updatedAt:
        newResource.updatedAt?.toISOString() || new Date().toISOString(),
    };

    // 刷新页面数据
    revalidatePath("/dashboard/resources");
    return { success: true, data: serializedResource };
  } catch (error) {
    console.error("创建资源失败:", error);
    return { success: false, message: "创建失败" };
  }
}
