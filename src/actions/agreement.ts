"use server";

import { prisma } from "@/lib/prisma";

// 获取协议内容
export async function getAgreementAction(type: string) {
  try {
    const agreement = await prisma.agreement.findUnique({
      where: { type },
    });

    if (!agreement) {
      return { success: false, message: "协议内容不存在" };
    }

    return {
      success: true,
      data: {
        id: agreement.id,
        type: agreement.type,
        title: agreement.title,
        content: agreement.content,
        updatedAt: agreement.updatedAt,
      },
    };
  } catch (error) {
    console.error("获取协议内容失败:", error);
    return { success: false, message: "获取协议内容失败" };
  }
}

// 获取所有协议列表
export async function getAllAgreementsAction() {
  try {
    const agreements = await prisma.agreement.findMany({
      select: {
        id: true,
        type: true,
        title: true,
        updatedAt: true,
      },
      orderBy: { id: "asc" },
    });

    return { success: true, data: agreements };
  } catch (error) {
    console.error("获取协议列表失败:", error);
    return { success: false, message: "获取协议列表失败" };
  }
}

// 更新协议内容（管理员使用）
export async function updateAgreementAction(
  type: string,
  title: string,
  content: string,
  userId: string
) {
  try {
    const agreement = await prisma.agreement.upsert({
      where: { type },
      update: {
        title,
        content,
        updatedBy: userId,
        updatedAt: new Date(),
      },
      create: {
        type,
        title,
        content,
        updatedBy: userId,
      },
    });

    return { success: true, message: "协议更新成功", data: agreement };
  } catch (error) {
    console.error("更新协议内容失败:", error);
    return { success: false, message: "更新协议内容失败" };
  }
}
