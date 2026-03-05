"use server";

import { db } from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";

// 默认头像列表
const DEFAULT_AVATARS = [
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Alexander&backgroundColor=b6e3f4",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Felix&backgroundColor=d1d4f9",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Lisa&backgroundColor=ffdfbf",
  "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Tiger",
  "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Cat",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Nolan&backgroundColor=c0aede",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Jessica&backgroundColor=fdcce5",
  "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Bear",
];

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
      include: { userProfile: true },
    });

    // 打印原始数据
    console.log("原始用户数据:", user);

    // 如果用户不存在，返回错误
    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    // 如果用户存在但没有个人资料，创建一个默认的
    if (!user.userProfile) {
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
          userProfile: {
            create: {
              // 设置默认头像、等级和经验值，其他信息默认为空
              avatar:
                DEFAULT_AVATARS[
                  Math.floor(Math.random() * DEFAULT_AVATARS.length)
                ],
              level: defaultLevel,
              experience: defaultExperience,
            },
          },
        },
        include: { userProfile: true },
      });
      return { success: true, data: updatedUser.userProfile };
    }

    // 检查并更新管理员和超级管理员的等级
    if (
      user.role === "ADMIN" ||
      user.role === "SUPER_ADMIN" ||
      user.role === "admin" ||
      user.role === "superadmin" ||
      user.role === "super_admin"
    ) {
      if (user.userProfile.level !== 5) {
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
          include: { userProfile: true },
        });
      }
    }

    return {
      success: true,
      data: {
        ...(user?.userProfile || {}),
        id: user!.id,
        username: user!.username,
        role: user?.role,
        deletionRequestedAt: user?.userProfile?.deletionRequestedAt,
      },
    };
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
    // 从 cookies 获取用户 ID
    const cookieStore = await cookies();
    const userId = cookieStore.get("zhige_token")?.value;

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    // 验证用户是否存在
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    console.log("使用当前登录用户ID:", userId);

    // 从FormData获取其他数据
    const nickname = formData.get("nickname") as string;
    const gender = Number(formData.get("gender")) || 0;
    const phone = formData.get("phone") as string;
    // 注意：Prisma schema 中使用的是 job 字段（映射到数据库的 industry 列）
    const job = formData.get("industry") as string;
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
      job,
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
      job,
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
      select: {
        experience: true,
        level: true,
        nickname: true,
        job: true,
        position: true,
        phone: true,
        bio: true,
        avatar: true,
        tags: true,
        wechatId: true,
        alipayId: true,
        weiboId: true,
        qqId: true,
      },
    });

    let currentExp = existingProfile?.experience || 0;
    let currentLevel = existingProfile?.level || 1;

    // 2. 计算经验值 (详细的游戏化逻辑)
    newExp = 0;
    if (rawData.nickname) newExp += 50;
    if (rawData.job) newExp += 100;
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
      if (!rawData.job && existingProfile.job) expDecrease += 100;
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
        job: rawData.job,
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
        id: randomUUID(),
        userId: userId,
        nickname: rawData.nickname,
        gender: rawData.gender,
        phone: rawData.phone,
        job: rawData.job,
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
        expDecrease: expDecrease,
      },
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

// 完善用户信息
interface OnboardingData {
  job: string;
  bio: string;
  skills: string;
}

export async function completeOnboarding(data: OnboardingData) {
  try {
    // 从 cookies 获取用户 ID
    const cookieStore = await cookies();
    let userId = cookieStore.get("zhige_token")?.value;

    if (!userId) {
      // 如果没有用户 ID，尝试从数据库中获取最新注册的用户
      const latestUser = await prisma.user.findFirst({
        orderBy: { createdAt: "desc" },
        select: { id: true },
      });

      if (!latestUser) {
        return { success: false, message: "用户未登录" };
      }

      userId = latestUser.id;
      console.log("完善信息 - 使用最新注册用户ID:", userId);
    }

    // 验证用户是否存在
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    console.log("完善信息 - 使用用户ID:", userId);
    console.log("完善信息 - 数据:", data);

    // 映射职业到行业和职位
    // 注意：Prisma schema 中使用的是 job 字段（映射到数据库的 industry 列）
    let job = "";
    let position = "";

    switch (data.job) {
      case "developer":
        job = "互联网/AI";
        position = "程序员";
        break;
      case "designer":
        job = "互联网/AI";
        position = "设计师";
        break;
      case "product":
        job = "互联网/AI";
        position = "产品经理";
        break;
      case "student":
        job = "教育";
        position = "学生";
        break;
      default:
        job = "其他";
        position = "其他";
    }

    // 计算经验值
    let newExp = 0;
    if (data.job) newExp += 20;
    if (data.bio) newExp += 30;

    // 获取用户当前的经验值
    const existingProfile = await prisma.userProfile.findUnique({
      where: { userId: userId },
      select: { experience: true },
    });

    const currentExp = existingProfile?.experience || 0;
    newExp = currentExp + newExp;

    // 计算等级
    let newLevel = 1;
    if (newExp >= 20000)
      newLevel = 5; // 传奇宗师
    else if (newExp >= 8000)
      newLevel = 4; // 领域专家
    else if (newExp >= 2000)
      newLevel = 3; // 资深行家
    else if (newExp >= 500)
      newLevel = 2; // 进阶学徒
    else newLevel = 1; // 知阁萌新

    // 更新用户资料
    await prisma.userProfile.upsert({
      where: { userId: userId },
      update: {
        job,
        position,
        bio: data.bio,
        tags: data.skills,
        experience: newExp,
        level: newLevel,
      },
      create: {
        id: randomUUID(),
        userId: userId,
        job,
        position,
        bio: data.bio,
        tags: data.skills,
        experience: newExp,
        level: newLevel,
      },
    });

    console.log("完善信息 - 成功");
    return {
      success: true,
      message: `资料提交成功！获得 ${newExp - currentExp} 积分奖励`,
      data: {
        experience: newExp,
        level: newLevel,
      },
    };
  } catch (error: any) {
    console.error("❌ 完善信息失败:", error);
    console.error("错误类型:", typeof error);
    console.error("错误消息:", error?.message);
    console.error("错误堆栈:", error?.stack);

    if (error?.message?.includes("Cannot read properties of undefined")) {
      return { success: false, message: "数据库连接失败，请检查配置" };
    }

    return { success: false, message: "完善信息失败，请稍后再试" };
  }
}

// 获取所有用户列表
export async function getUsers() {
  try {
    // 从数据库获取所有用户，包括用户资料
    const users = await prisma.user.findMany({
      include: {
        userProfile: true,
        posts: true,
        resources: true,
      },
    });

    // 转换数据格式
    const formattedUsers = users.map((user) => ({
      id: user.id,
      nickname: user.userProfile?.nickname || "未设置昵称",
      email: user.userProfile?.email || "未设置邮箱",
      phone: user.userProfile?.phone,
      role: user.role as any,
      status: "active" as string,
      avatar:
        user.userProfile?.avatar ||
        "https://api.dicebear.com/9.x/avataaars/svg?seed=default",
      createdAt: user.createdAt.toISOString().split("T")[0],
      lastLoginAt: user.userProfile?.updatedAt
        ? user.userProfile.updatedAt.toISOString().replace("T", " ")
        : undefined,
      contentCount: user.posts.length + user.resources.length,
      experience: user.userProfile?.experience || 0,
      points: user.userProfile?.points || 0,
    }));

    return { success: true, data: formattedUsers };
  } catch (error) {
    console.error("❌ 获取用户列表失败:", error);
    return { success: false, message: "获取用户列表失败" };
  }
}

// 获取内容列表
export async function getContents() {
  try {
    // 从数据库获取所有内容（帖子和资源）
    const [posts, resources] = await Promise.all([
      prisma.post.findMany({
        include: {
          user: {
            include: {
              userProfile: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.resource.findMany({
        include: {
          user: {
            include: {
              userProfile: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
    ]);

    // 转换帖子数据
    const postContents = posts.map((post) => ({
      id: `post-${post.id}`,
      title: post.title,
      type: "post" as const,
      status: "published" as const,
      summary: post.content?.substring(0, 100) + "..." || "无内容",
      views: post.views,
      likes: post.likes,
      comments: 0, // 数据库中没有评论字段
      createdAt: post.createdAt.toISOString().split("T")[0],
      updatedAt: post.createdAt.toISOString().split("T")[0],
      category: post.type,
      author: {
        name: post.authorName,
        avatar:
          post.user?.userProfile?.avatar ||
          "https://api.dicebear.com/9.x/avataaars/svg?seed=default",
      },
    }));

    // 转换资源数据
    const resourceContents = resources.map((resource) => ({
      id: `resource-${resource.id}`,
      title: resource.title,
      type: "resource" as const,
      status: "published" as const,
      summary: resource.description?.substring(0, 100) + "..." || "无描述",
      views: resource.views,
      likes: 0, // 数据库中没有点赞字段
      comments: 0, // 数据库中没有评论字段
      createdAt: resource.createdAt.toISOString().split("T")[0],
      updatedAt: resource.createdAt.toISOString().split("T")[0],
      category: resource.fileType,
      author: {
        name: resource.authorName,
        avatar:
          resource.user?.userProfile?.avatar ||
          "https://api.dicebear.com/9.x/avataaars/svg?seed=default",
      },
    }));

    // 合并并返回所有内容
    const allContents = [...postContents, ...resourceContents].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    return { success: true, data: allContents };
  } catch (error) {
    console.error("❌ 获取内容列表失败:", error);
    return { success: false, message: "获取内容列表失败" };
  }
}

// 删除内容
export async function deleteContent(contentId: string) {
  try {
    // 解析内容ID，格式为 post-${id} 或 resource-${id}
    let type: string;
    let id: number;

    if (contentId.startsWith("post-")) {
      type = "post";
      const idStr = contentId.substring("post-".length);
      id = parseInt(idStr);
    } else if (contentId.startsWith("resource-")) {
      type = "resource";
      const idStr = contentId.substring("resource-".length);
      id = parseInt(idStr);
    } else {
      return { success: false, message: "无效的内容ID格式" };
    }

    if (isNaN(id)) {
      return { success: false, message: "无效的内容ID" };
    }

    console.log("删除内容:", { type, id, contentId });

    // 检查内容是否存在
    let exists = false;
    if (type === "post") {
      const post = await prisma.post.findUnique({ where: { id: id } });
      exists = !!post;
      console.log("帖子是否存在:", exists, post);
    } else if (type === "resource") {
      const resource = await prisma.resource.findUnique({ where: { id: id } });
      exists = !!resource;
      console.log("资源是否存在:", exists, resource);
    }

    if (!exists) {
      return { success: false, message: `内容不存在: ${type}-${id}` };
    }

    if (type === "post") {
      // 删除帖子
      await prisma.post.delete({
        where: { id: id },
      });
      console.log("帖子删除成功:", id);
    } else if (type === "resource") {
      // 删除资源
      await prisma.resource.delete({
        where: { id: id },
      });
      console.log("资源删除成功:", id);
    } else {
      return { success: false, message: "未知的内容类型" };
    }

    return { success: true, message: "删除成功" };
  } catch (error) {
    console.error("❌ 删除内容失败:", error);
    if (error instanceof Error) {
      console.error("错误详情:", error.message);
      console.error("错误堆栈:", error.stack);
      return { success: false, message: `删除失败: ${error.message}` };
    }
    return { success: false, message: "删除内容失败" };
  }
}

// 获取财务数据
export async function getFinanceData() {
  try {
    // 从 cookies 获取用户 ID
    const cookieStore = await cookies();
    const userId = cookieStore.get("zhige_token")?.value;

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    // 获取用户信息
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userProfile: true,
        assetRecords: true,
        purchases: true,
        resources: true,
      },
    });

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    // 计算财务数据
    const balance = user.userProfile?.points || 0;
    const revenue = balance / 10; // 假设 10 积分 = 1 元
    const frozen = 0; // 数据库中没有冻结金额字段
    const monthIncome = 0; // 简化处理
    const monthExpense = 0; // 简化处理

    // 生成交易记录
    const transactions = [];

    // 添加购买记录
    for (const purchase of user.purchases) {
      transactions.push({
        id: `P-${purchase.id}`,
        title: "购买资源消费",
        resourceName: "未知资源",
        resourceType: "未知类型",
        resourceSize: "未知大小",
        resourceAuthor: "未知作者",
        resourceCover: `https://api.dicebear.com/9.x/shapes/svg?seed=${purchase.id}`,
        type: "EXPENSE" as const,
        amount: -purchase.cost,
        moneyEquivalent: -purchase.cost / 10,
        date: purchase.createdAt.toISOString().replace("T", " "),
        status: "SUCCESS" as const,
        method: "余额支付",
        account: "当前账户",
      });
    }

    // 添加资源售出收益
    for (const resource of user.resources) {
      if (resource.purchases > 0) {
        transactions.push({
          id: `S-${resource.id}`,
          title: "资源售出收益",
          resourceName: resource.title,
          resourceType: resource.fileType,
          resourceSize: resource.fileSize,
          resourceAuthor: resource.authorName,
          resourceCover: `https://api.dicebear.com/9.x/shapes/svg?seed=${resource.id}`,
          type: "INCOME" as const,
          amount: resource.purchases * 10, // 假设每个购买获得 10 积分
          moneyEquivalent: resource.purchases * 1, // 10 积分 = 1 元
          date: resource.createdAt.toISOString().replace("T", " "),
          status: "SUCCESS" as const,
          method: "系统结算",
          account: "余额账户",
        });
      }
    }

    // 添加资产记录
    for (const record of user.assetRecords) {
      transactions.push({
        id: `A-${record.id}`,
        title: record.actionName,
        type: record.tradeType as any,
        amount: parseInt(record.amountDisplay) || 0,
        moneyEquivalent: (parseInt(record.amountDisplay) || 0) / 10,
        date: record.createdAt.toISOString().replace("T", " "),
        status: "SUCCESS" as const,
        method: "系统操作",
        account: "余额账户",
      });
    }

    // 按时间排序
    transactions.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    return {
      success: true,
      data: {
        balance,
        revenue,
        frozen,
        monthIncome,
        monthExpense,
        user: {
          nickname: user.userProfile?.nickname || "用户",
          avatar:
            user.userProfile?.avatar ||
            "https://api.dicebear.com/9.x/adventurer/svg?seed=default",
        },
        bindings: {
          alipay: user.userProfile?.alipayId ? "138****8888" : "",
          wechat: user.userProfile?.wechatId ? "wxid_888888" : "",
        },
        list: transactions,
      },
    };
  } catch (error) {
    console.error("❌ 获取财务数据失败:", error);
    return { success: false, message: "获取财务数据失败" };
  }
}
