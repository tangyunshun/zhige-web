'use server'

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

export async function getUserProfile() {
  try {
    // 从 cookies 获取用户 ID
    const cookieStore = await cookies();
    const userId = cookieStore.get("zhige_token")?.value;
    
    // 如果 cookies 中没有，从 FormData 中获取用户 ID
    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    // 强制从数据库中获取最新用户资料，不使用缓存
    let user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true }
    });

    // 如果用户不存在，返回错误
    if (!user) {
      return { success: false, message: "用户不存在" };
    }
    
    // 如果用户存在但没有个人资料，创建一个默认的
    if (!user.profile) {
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
              level: 1,
              experience: 0
            }
          }
        },
        include: { profile: true }
      });
      return { success: true, data: updatedUser.profile };
    }
    
    return { success: true, data: user.profile };
  } catch (error) {
    console.error("❌ 获取资料失败:", error);
    return { success: false, message: "获取数据异常" };
  }
}

export async function updateProfile(formData: FormData) {
  try {
    // 从 FormData 获取用户 ID
    let userId = formData.get("userId") as string;
    
    // 如果 FormData 中没有，从 cookies 获取用户 ID
    if (!userId) {
      const cookieStore = await cookies();
      userId = cookieStore.get("zhige_token")?.value;
    }
    
    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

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
      where: { userId: userId },
      update: { 
        ...rawData, 
        experience: newExp, 
        level: newLevel
      },
      create: { 
        userId: userId, 
        ...rawData, 
        experience: newExp, 
        level: newLevel 
      }
    });

    // 4. 刷新页面数据
    revalidatePath('/dashboard/settings');
    
    // 5. 返回最新的用户资料
    return { success: true, message: `保存成功！当前经验值 ${newExp}，等级 Lv.${newLevel}` };
  } catch (error) {
    console.error("❌ 更新资料失败:", error);
    
    // 更详细的错误处理
    if (error instanceof Error) {
      console.error("错误详情:", error.message);
      console.error("错误堆栈:", error.stack);
      
      // 根据错误类型返回更具体的错误信息
      if (error.message.includes('connection') || error.message.includes('connect')) {
        return { success: false, message: "保存失败，数据库连接异常，请检查数据库服务是否正常运行" };
      } else if (error.message.includes('length') || error.message.includes('size')) {
        return { success: false, message: "保存失败，数据过长，请尝试上传更小的头像图片" };
      } else if (error.message.includes('column') || error.message.includes('field')) {
        return { success: false, message: "保存失败，数据库字段错误，请联系管理员" };
      }
    }
    
    return { success: false, message: "保存失败，请稍后再试" };
  }
}