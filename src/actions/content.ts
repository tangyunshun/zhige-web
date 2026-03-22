"use server";

import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

// ================= 1. 真实：上传并发布知识资源 (带智能外键防爆机制) =================
export async function createResourceAction(formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const fileDescription = formData.get("fileDescription") as string;
  const price = Number(formData.get("price") || 0);
  const rawUserId = formData.get("userId") as string;
  const authorName = formData.get("authorName") as string;
  const file = formData.get("file") as File;

  console.log("createResourceAction 接收到的数据:", {
    title,
    hasFile: !!file,
    fileType: typeof file,
    fileName: file?.name,
    fileSize: file?.size,
    rawUserId,
  });

  if (!title) return { success: false, message: "资源标题不能为空" };
  if (!file || typeof file === "string") {
    return { success: false, message: "未接收到有效的文件流，请检查前端" };
  }
  if (!rawUserId || rawUserId === "mock_user_id") {
    return { success: false, message: "未登录用户不能上传文件" };
  }

  try {
    // 🔥 核心修复：外键约束防御机制
    let validUserId: string | null = rawUserId;
    let finalAuthorName = authorName || "匿名用户";

    // 1. 检查传过来的 userId 在数据库里到底存不存在
    const user = await prisma.user.findUnique({
      where: { id: validUserId },
      include: {
        userProfile: true,
      },
    });
    if (user) {
      // 用户存在，更新authorName为用户的昵称或用户名
      finalAuthorName = user.userProfile?.nickname || user.username;
    } else {
      // 用户不存在（已删除），userId设为null
      validUserId = null;
      finalAuthorName = "特殊用户";
    }

    // ===== 下面是正常的文件物理落盘逻辑 =====
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = join(process.cwd(), "public/uploads");
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    const safeOriginalName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "");
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e4)}`;
    const fileName = `${uniqueSuffix}-${safeOriginalName}`;
    const filePath = join(uploadDir, fileName);

    await writeFile(filePath, buffer);
    const fileUrl = `/uploads/${fileName}`;

    const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2) + " MB";
    const fileType = file.type || "application/octet-stream";

    const colors = ["blue", "purple", "emerald", "amber", "rose"];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    // ===== 存入数据库 =====
    const newResource = await prisma.resource.create({
      data: {
        title,
        description: description || fileDescription || "",
        price: price,
        authorName: finalAuthorName, // 使用最终确定的作者名
        fileType: fileType,
        fileSize: fileSizeMB,
        fileUrl: fileUrl,
        uiColor: randomColor,
        userId: validUserId, // 只在用户存在时设置userId
      },
    });

    // 序列化数据，将 Decimal 转换为 number
    const serializedResource = {
      ...newResource,
      price: Number(newResource.price),
      views: Number(newResource.views) || 0,
      downloads: Number(newResource.downloads) || 0,
      likes: Number(newResource.likes) || 0,
      purchases: Number(newResource.purchases) || 0,
      complaintCount: Number(newResource.complaintCount) || 0,
      totalRevenue: newResource.totalRevenue ? Number(newResource.totalRevenue) : 0,
      createdAt:
        newResource.createdAt?.toISOString() || new Date().toISOString(),
    };

    return { success: true, message: "资源入库成功", data: serializedResource };
  } catch (error: any) {
    console.error("【后端文件落盘或入库严重错误】:", error);
    return { success: false, message: `后端处理失败: ${error.message}` };
  }
}

// ================= 2. 真实：发布众筹悬赏帖 =================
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
    const result = await prisma.$transaction(async (tx) => {
      const newPost = await tx.post.create({
        data: {
          title,
          content,
          type: "bounty",
          bountyAmount,
          authorName: authorName || "匿名求助者",
          status: "open",
          userId: userId, // 悬赏通常在有真实账号后操作，暂时不加防爆
        },
      });

      if (bountyAmount > 0) {
        await tx.assetRecord.create({
          data: {
            userId: userId,
            assetType: "points",
            tradeType: "expense",
            actionName: "发布悬赏",
            amountDisplay: `-${bountyAmount}`,
          },
        });
      }

      return newPost;
    });

    return { success: true, message: "悬赏发布成功", data: result };
  } catch (error: any) {
    console.error("发布悬赏失败:", error);
    return { success: false, message: `发布失败: ${error.message}` };
  }
}
