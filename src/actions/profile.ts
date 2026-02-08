'use server'

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// 模拟当前登录用户 (真实项目中这里会从 Session 获取 user.id)
const MOCK_USER_ID = "user_demo_001";

export async function getUserProfile() {
  try {
    let user = await prisma.user.findUnique({
      where: { id: MOCK_USER_ID },
      include: { profile: true }
    });

    // 如果用户不存在，初始化一个默认的
    if (!user) {
      user = await prisma.user.create({
        data: {
          id: MOCK_USER_ID,
          username: "demo_user",
          password: "password123",
          role: "USER",
          profile: {
            create: {
              nickname: "新用户_" + Math.floor(Math.random() * 100),
              industry: "互联网/AI",
              position: "产品经理",
              tags: "爱学习",
              gender: 0,
              level: 1,
              experience: 0
            }
          }
        },
        include: { profile: true }
      });
    }
    return { success: true, data: user.profile };
  } catch (error) {
    console.error("❌ 获取资料失败:", error);
    return { success: false, message: "获取数据异常" };
  }
}

export async function updateProfile(formData: FormData) {
  try {
    // 1. 获取所有表单数据
    const rawData = {
      nickname: formData.get("nickname") as string,
      gender: Number(formData.get("gender")),
      phone: formData.get("phone") as string,
      industry: formData.get("industry") as string,
      position: formData.get("position") as string,
      bio: formData.get("bio") as string,
      tags: formData.get("tags") as string,
      avatar: formData.get("avatar") as string, // 这里接收的是 Base64 长字符串
      
      // 社交状态：如果前端传了 "bound"，我们就存一个模拟的 ID
      // 在真实项目中，这里存的应该是微信返回的 openid
      wechatId: formData.get("wechatId") === "bound" ? "wx_mock_id_123" : null,
      alipayId: formData.get("alipayId") === "bound" ? "ali_mock_id_123" : null,
      weiboId: formData.get("weiboId") === "bound" ? "wb_mock_id_123" : null,
      qqId: formData.get("qqId") === "bound" ? "qq_mock_id_123" : null,
    };

    // 2. 计算经验值 (简单的游戏化逻辑)
    let newExp = 0;
    if (rawData.nickname) newExp += 50;
    if (rawData.industry) newExp += 100;
    if (rawData.bio) newExp += 100;
    if (rawData.avatar && rawData.avatar.length > 100) newExp += 200; // 真实头像
    if (rawData.wechatId) newExp += 150;
    
    // 计算等级
    let newLevel = 1;
    if (newExp >= 1000) newLevel = 5;
    else if (newExp >= 500) newLevel = 3;
    else if (newExp >= 200) newLevel = 2;

    // 3. 真实写入数据库
    await prisma.userProfile.upsert({
      where: { userId: MOCK_USER_ID },
      update: { 
        ...rawData, 
        experience: newExp, 
        level: newLevel,
        updatedAt: new Date() 
      },
      create: { 
        userId: MOCK_USER_ID, 
        ...rawData, 
        experience: newExp, 
        level: newLevel 
      }
    });

    // 4. 刷新页面数据
    revalidatePath('/dashboard/settings');
    
    return { success: true, message: `保存成功！当前经验值 ${newExp}，等级 Lv.${newLevel}` };
  } catch (error) {
    console.error("❌ 更新资料失败:", error);
    return { success: false, message: "保存失败，数据过长或数据库连接异常" };
  }
}