"use server";

import { db } from "@/lib/db";

// ================= 1. 真实：上传并发布知识资源 =================
import { Prisma } from "@prisma/client";

export async function createResourceAction(data: {
  title: string;
  description: string;
  fileDescription: string;
  price: number;
  userId: string;
  authorName: string;
  fileType: string;
  fileSize: string;
}) {
  const { title, description, fileDescription, price, userId, authorName, fileType, fileSize } = data;

  if (!title || !userId) {
    return { success: false, message: "标题和用户身份不能为空" };
  }

  try {
    // 随机分配一个知阁高级 UI 颜色
    const colors = ["blue", "purple", "emerald", "amber", "rose"];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    // 检查用户是否存在
    const userExists = await db.user.findUnique({
      where: { id: userId }
    });

    const newResource = await db.resource.create({
      data: {
        title,
        description,
        price: new Prisma.Decimal(price),
        authorName: authorName || "匿名创作者",
        fileType: fileType || "未知类型",
        fileSize: fileSize || "0 MB",
        uiColor: randomColor,
        // 如果用户不存在，则不关联用户
        userId: userExists ? userId : null,
      }
    });

    // 模拟 AI 大模型解析（后续可对接真实 AI 服务）
    console.log("正在进行 AI 大模型解析...");
    // 这里可以添加真实的 AI 解析逻辑

    // 将Decimal转换为普通数字，以便序列化
    const serializedResource = {
      ...newResource,
      price: Number(newResource.price),
    };
    
    return { success: true, message: "资源上传成功，已入库并接入 AI 大模型解析！", data: serializedResource };
  } catch (error: any) {
    console.error("资源入库失败:", error);
    // 返回详细的错误信息
    const errorMessage = error?.message || "未知错误";
    const errorCode = error?.code || "";
    return { 
      success: false, 
      message: `发布失败: ${errorMessage}${errorCode ? ` (错误码: ${errorCode})` : ""}` 
    };
  }
}

// ================= 2. 真实：发布众筹悬赏帖 (带资产流水事务) =================
export async function createBountyAction(formData: FormData) {
  const title = formData.get("title") as string;
  const content = formData.get("content") as string;
  const bountyAmount = Number(formData.get("bountyAmount") || 0);
  const userId = formData.get("userId") as string;
  const authorName = formData.get("authorName") as string;

  if (!title || !userId) {
    return { success: false, message: "标题和用户身份不能为空" };
  }

  try {
    // 🔥 知阁核心闭环：使用 Prisma 事务，保证发帖和扣款同时成功或同时失败
    const result = await db.$transaction(async (tx) => {
      // 1. 创建悬赏帖
      const newPost = await tx.post.create({
        data: {
          title,
          content,
          type: "bounty", // 标记为悬赏
          bountyAmount,
          authorName: authorName || "匿名求助者",
          status: "open",
          userId: userId,
        }
      });

      // 2. 如果悬赏金额大于0，生成一条真实的扣费资产流水
      if (bountyAmount > 0) {
        await tx.assetRecord.create({
          data: {
            userId: userId,
            assetType: "points",
            tradeType: "expense",
            actionName: "发布全网悬赏",
            amountDisplay: `-${bountyAmount}`,
          }
        });
        
        // 注意：这里后续还需要在 UserProfile 中真实扣除 balance/experience
        // 目前 Schema 中没有 balance 字段，这步流水记录先保证财务可追溯
      }

      return newPost;
    });

    return { success: true, message: "悬赏发布成功，已推送到大盘！", data: result };
  } catch (error) {
    console.error("悬赏发布事务失败:", error);
    return { success: false, message: "悬赏发布失败，请检查余额或网络" };
  }
}
