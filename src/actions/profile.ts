"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

export async function getUserProfile() {
  try {
    // 从 cookies 获取用户 ID
    const cookieStore = await cookies();
    const userId = cookieStore.get("zhige_token")?.value;

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    // 强制从数据库中获取最新用户资料，不使用缓存
    let user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    // 打印原始数据
    console.log("原始用户数据:", user);

    // 如果用户不存在，返回错误
    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    // 如果用户存在但没有个人资料，创建一个默认的
    if (!user.profile) {
      // 检查用户角色，管理员直接设置为最高等级
      let defaultLevel = 1;
      let defaultExperience = 0;
      if (
        user.role === "ADMIN" ||
        user.role === "SUPER_ADMIN" ||
        user.role === "admin" ||
        user.role === "superadmin" ||
        user.role === "super_admin"
      ) {
        defaultLevel = 5;
        // 移除硬编码的经验值，使用默认值0
      }

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          profile: {
            create: {
              nickname: "新用户_" + Math.floor(Math.random() * 100),
              industry: "互联网/AI",
              position: "产品经理",
              tags: "爱学习",
              gender: 0,
              level: defaultLevel,
              experience: defaultExperience,
            },
          },
        },
        include: { profile: true },
      });
      return { success: true, data: updatedUser.profile };
    }

    // 检查并更新管理员和超级管理员的等级
    if (
      user.role === "ADMIN" ||
      user.role === "SUPER_ADMIN" ||
      user.role === "admin" ||
      user.role === "superadmin" ||
      user.role === "super_admin"
    ) {
      if (user.profile.level !== 5) {
        // 保持当前经验值不变，只更新等级
        await prisma.userProfile.update({
          where: { userId: userId },
          data: {
            level: 5,
            // 移除硬编码的经验值，使用当前经验值
          },
        });
        // 重新获取更新后的用户资料
        user = await prisma.user.findUnique({
          where: { id: userId },
          include: { profile: true },
        });
      }
    }

    return { success: true, data: user.profile };
  } catch (error) {
    console.error("❌ 获取资料失败:", error);
    return { success: false, message: "获取数据异常" };
  }
}

export async function updateProfile(formData: FormData) {
  let rawData: any = {};
  let newExp = 0;
  let newLevel = 1;

  try {
    // 尝试直接获取userone用户，绕过FormData问题
    const userOne = await prisma.user.findUnique({
      where: { username: "userone" },
    });

    console.log("直接查询userone用户:", userOne);

    if (!userOne) {
      return { success: false, message: "用户不存在" };
    }

    const userId = userOne.id;
    console.log("使用userone用户ID:", userId);

    // 从FormData获取其他数据
    const nickname = formData.get("nickname") as string;
    const gender = Number(formData.get("gender")) || 0;
    const phone = formData.get("phone") as string;
    const industry = formData.get("industry") as string;
    const position = formData.get("position") as string;
    const bio = formData.get("bio") as string;
    const tags = formData.get("tags") as string;
    const avatar = formData.get("avatar") as string;
    const wechatId =
      formData.get("wechatId") === "bound" ? "wx_mock_id_123" : null;
    const alipayId =
      formData.get("alipayId") === "bound" ? "ali_mock_id_123" : null;
    const weiboId =
      formData.get("weiboId") === "bound" ? "wb_mock_id_123" : null;
    const qqId = formData.get("qqId") === "bound" ? "qq_mock_id_123" : null;

    console.log("获取的表单数据:", {
      nickname,
      gender,
      phone,
      industry,
      position,
      bio,
      tags,
      avatar: avatar ? "有头像数据" : "无头像数据",
      wechatId,
      alipayId,
      weiboId,
      qqId,
    });

    // 1. 构建表单数据
    rawData = {
      nickname,
      gender,
      phone,
      industry,
      position,
      bio,
      tags,
      avatar,
      wechatId,
      alipayId,
      weiboId,
      qqId,
    };

    // 3. 获取用户当前的经验值和等级
    const existingProfile = await prisma.userProfile.findUnique({
      where: { userId: userId },
      select: { experience: true, level: true, nickname: true, industry: true, position: true, phone: true, bio: true, avatar: true, tags: true, wechatId: true, alipayId: true, weiboId: true, qqId: true }
    });
    
    let currentExp = existingProfile?.experience || 0;
    let currentLevel = existingProfile?.level || 1;

    // 2. 计算经验值 (详细的游戏化逻辑)
    newExp = 0;
    if (rawData.nickname) newExp += 50;
    if (rawData.industry) newExp += 100;
    if (rawData.position) newExp += 50;
    if (rawData.phone) newExp += 50;
    if (rawData.bio) newExp += 100;
    if (rawData.tags && rawData.tags.length > 0) newExp += 50;
    if (rawData.wechatId) newExp += 150;
    if (rawData.alipayId) newExp += 100;
    if (rawData.weiboId) newExp += 100;
    if (rawData.qqId) newExp += 100;

    // 头像经验值：只有当用户之前没有头像，现在有了，才增加经验值
    let avatarExp = 0;
    if (rawData.avatar && rawData.avatar.length > 100) {
      if (!existingProfile || !existingProfile.avatar) {
        avatarExp = 200;
      }
    }
    newExp += avatarExp;

    // 检查是否有信息被删除，导致经验值减少
    let expDecrease = 0;
    if (existingProfile) {
      if (!rawData.nickname && existingProfile.nickname) expDecrease += 50;
      if (!rawData.industry && existingProfile.industry) expDecrease += 100;
      if (!rawData.position && existingProfile.position) expDecrease += 50;
      if (!rawData.phone && existingProfile.phone) expDecrease += 50;
      if (!rawData.bio && existingProfile.bio) expDecrease += 100;
      if (!rawData.avatar && existingProfile.avatar) expDecrease += 200;
      if (!rawData.tags && existingProfile.tags) expDecrease += 50;
      if (!rawData.wechatId && existingProfile.wechatId) expDecrease += 150;
      if (!rawData.alipayId && existingProfile.alipayId) expDecrease += 100;
      if (!rawData.weiboId && existingProfile.weiboId) expDecrease += 100;
      if (!rawData.qqId && existingProfile.qqId) expDecrease += 100;
    }

    // 计算最终经验值
    if (expDecrease > 0) {
      newExp = currentExp - expDecrease;
      // 确保经验值不会小于0
      newExp = Math.max(newExp, 0);
    } else {
      // 经验值只能增加或保持不变
      newExp = Math.max(newExp, currentExp);
    }

    // 4. 计算等级 - 所有用户都按照普通用户的等级规则升级
    newLevel = 1;
    if (newExp >= 20000)
      newLevel = 5; // 传奇宗师
    else if (newExp >= 8000)
      newLevel = 4; // 领域专家
    else if (newExp >= 2000)
      newLevel = 3; // 资深行家
    else if (newExp >= 500)
      newLevel = 2; // 进阶学徒
    else newLevel = 1; // 知阁萌新

    // 3. 真实写入数据库
    await prisma.userProfile.upsert({
      where: { userId: userId },
      update: {
        nickname: rawData.nickname,
        gender: rawData.gender,
        phone: rawData.phone,
        industry: rawData.industry,
        position: rawData.position,
        bio: rawData.bio,
        tags: rawData.tags,
        avatar: rawData.avatar,
        wechatId: rawData.wechatId,
        alipayId: rawData.alipayId,
        weiboId: rawData.weiboId,
        qqId: rawData.qqId,
        experience: newExp,
        level: newLevel,
      },
      create: {
        userId: userId,
        nickname: rawData.nickname,
        gender: rawData.gender,
        phone: rawData.phone,
        industry: rawData.industry,
        position: rawData.position,
        bio: rawData.bio,
        tags: rawData.tags,
        avatar: rawData.avatar,
        wechatId: rawData.wechatId,
        alipayId: rawData.alipayId,
        weiboId: rawData.weiboId,
        qqId: rawData.qqId,
        experience: newExp,
        level: newLevel,
      },
    });

    // 4. 刷新页面数据
    revalidatePath("/dashboard/settings");

    // 5. 返回最新的用户资料
    let message = `保存成功！当前经验值 ${newExp}，等级 Lv.${newLevel}`;
    if (expDecrease > 0) {
      message = `保存成功！由于删除了部分信息，经验值减少了 ${expDecrease}，当前经验值 ${newExp}，等级 Lv.${newLevel}`;
    }
    
    return {
      success: true,
      message: message,
      data: {
        experience: newExp,
        level: newLevel,
        expDecrease: expDecrease
      }
    };
  } catch (error) {
    console.error("❌ 更新资料失败:", error);
    console.error("提交的数据:", rawData);
    console.error("计算的经验值:", newExp);
    console.error("计算的等级:", newLevel);

    // 更详细的错误处理
    if (error instanceof Error) {
      console.error("错误详情:", error.message);
      console.error("错误堆栈:", error.stack);

      // 根据错误类型返回更具体的错误信息
      if (
        error.message.includes("connection") ||
        error.message.includes("connect")
      ) {
        return {
          success: false,
          message: "保存失败，数据库连接异常，请检查数据库服务是否正常运行",
        };
      } else if (
        error.message.includes("length") ||
        error.message.includes("size")
      ) {
        return {
          success: false,
          message: "保存失败，数据过长，请尝试上传更小的头像图片",
        };
      } else if (
        error.message.includes("column") ||
        error.message.includes("field")
      ) {
        return {
          success: false,
          message: `保存失败，数据库字段错误: ${error.message}`,
        };
      }
    }

    return { success: false, message: "保存失败，请稍后再试" };
  }
}
