"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function updateProfile(userId: string, data: { username: string; job: string; bio: string }) {
  try {
    // 1. 查找用户
    const user = await db.user.findUnique({ where: { id: userId } });
    if (!user) return { success: false, message: "用户不存在" };

    // 2. 计算奖励积分 (如果是第一次填写，给予奖励)
    let reward = 0;
    if (!user.job && data.job) reward += 20; // 首次填写职业
    if (!user.bio && data.bio) reward += 30; // 首次填写简介

    // 3. 更新数据库
    await db.user.update({
      where: { id: userId },
      data: {
        username: data.username,
        job: data.job,
        bio: data.bio,
        // 这里只是模拟增加余额作为奖励，实际可以加积分字段
        // balance: { increment: reward > 0 ? 0.1 : 0 } 
      }
    });

    // 4. 刷新页面数据
    revalidatePath("/dashboard");
    return { success: true, message: "保存成功", reward };

  } catch (error) {
    console.error("更新个人资料失败:", error);
    return { success: false, message: "保存失败，请稍后重试" };
  }
}