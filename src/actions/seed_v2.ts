'use server'

import { prisma } from "@/lib/prisma";

export async function seedV2() {
  try {
    // 1. 先创建一个创作者用户 (必须先有用户，才能发帖)
    const creator = await prisma.user.create({
      data: {
        username: "tech_master",
        password: "hashed_password_123", // 模拟密码
        role: "CREATOR",
        profile: {
          create: {
            nickname: "AI折腾家",
            bio: "专注大模型落地应用",
            avatar: "bg-blue-500" // 模拟头像颜色
          }
        },
        wallet: { create: { balance: 100 } } // 顺便开个钱包
      }
    });

    console.log("✅ 用户创建成功:", creator.id);

    // 2. 创建一些帖子 (关联这个用户)
    await prisma.post.createMany({
      data: [
        {
          title: "DeepSeek-R1 本地部署全攻略",
          content: "详细教程内容...",
          description: "无需显卡，手把手教你用 Ollama 在本地跑大模型...",
          authorId: creator.id, // 关联上面创建的用户
          views: 890, likes: 120
        },
        {
          title: "2026年适合程序员的副业路子",
          content: "详细教程内容...",
          description: "接单、卖课、独立开发，哪条路更适合你？",
          authorId: creator.id,
          views: 1560, likes: 210
        }
      ]
    });

    // 3. 创建一些资源
    await prisma.resource.createMany({
      data: [
        {
          title: "Java 高级面试题库.pdf",
          fileUrl: "https://mock.com/file1.pdf",
          fileSize: "15MB",
          fileType: "PDF",
          price: 19,
          userId: creator.id,
          status: "APPROVED",
          downloads: 1200
        },
        {
          title: "SaaS 后台设计组件库.fig",
          fileUrl: "https://mock.com/file2.fig",
          fileSize: "50MB",
          fileType: "FIG",
          price: 99,
          userId: creator.id,
          status: "APPROVED",
          downloads: 560
        }
      ]
    });

    return { success: true, message: "数据填充成功！" };
  } catch (error) {
    console.error("填充失败:", error);
    return { success: false, message: String(error) };
  }
}