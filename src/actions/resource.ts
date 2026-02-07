'use server'

import { db } from "@/lib/db"; // 确保你之前配置了 prisma 实例
import { revalidatePath } from "next/cache";

// 获取当前用户的资源列表
export async function getUserResources(userId: string) {
  try {
    const resources = await db.resource.findMany({
      where: { userId: userId },
      orderBy: { createdAt: 'desc' }
    });
    return { success: true, data: resources };
  } catch (error) {
    console.error("获取资源失败:", error);
    return { success: false, message: "数据加载失败" };
  }
}

// 创建新资源 (模拟上传后的入库)
export async function createResource(data: any) {
  try {
    const newResource = await db.resource.create({
      data: {
        title: data.title,
        description: data.description,
        fileUrl: data.fileUrl,
        fileSize: data.fileSize,
        fileType: data.fileType,
        price: Number(data.price),
        userId: data.userId, // 这里需要传入真实的用户ID
        status: 'pending' // 默认审核中
      }
    });
    
    // 刷新页面数据
    revalidatePath('/dashboard/resources');
    return { success: true, data: newResource };
  } catch (error) {
    console.error("创建资源失败:", error);
    return { success: false, message: "创建失败" };
  }
}
