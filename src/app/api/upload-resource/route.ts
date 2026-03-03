import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { existsSync } from "fs";
import { join } from "path";

export async function POST(request: NextRequest) {
  try {
    // 解析 JSON 数据
    const resourceData = await request.json();

    // 提取数据
    const title = resourceData.title;
    const description = resourceData.description;
    const price = Number(resourceData.price || 0);
    const userId = resourceData.userId;
    const authorName = resourceData.authorName;
    const fileUrl = resourceData.fileUrl;
    const fileName = resourceData.fileName;
    const fileSize = resourceData.fileSize;
    const fileType = resourceData.fileType;

    console.log("接收到的资源数据:", { title, userId, fileName, fileUrl });

    // 验证数据
    if (!title) {
      return NextResponse.json(
        { success: false, message: "标题不能为空" },
        { status: 400 },
      );
    }
    if (!userId) {
      return NextResponse.json(
        { success: false, message: "用户身份不能为空" },
        { status: 400 },
      );
    }
    if (!fileUrl) {
      return NextResponse.json(
        { success: false, message: "文件不能为空" },
        { status: 400 },
      );
    }

    // 检查文件是否存在
    const uploadDir = join(process.cwd(), "public");
    const fullFilePath = join(uploadDir, fileUrl);
    if (!existsSync(fullFilePath)) {
      console.error("文件不存在:", fullFilePath);
      return NextResponse.json(
        { success: false, message: "文件不存在" },
        { status: 400 },
      );
    }

    // 生成文件大小显示
    const fileSizeMB = (fileSize / (1024 * 1024)).toFixed(2) + " MB";

    // 提取文件信息
    const finalFileType = fileType || "application/octet-stream";

    // 随机分配颜色
    const colors = ["blue", "purple", "emerald", "amber", "rose"];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    // 检查用户是否存在并获取用户信息
    let finalAuthorName = authorName || "匿名创作者";
    let validUserId = userId;
    
    console.log('检查用户存在性，userId:', userId);
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userProfile: true
      }
    });
    
    console.log('用户查询结果:', user);
    
    if (user) {
      // 用户存在，使用真实的用户信息
      finalAuthorName = user.userProfile?.nickname || user.username;
      console.log('用户存在，使用真实信息:', { userId: user.id, authorName: finalAuthorName });
    } else {
      // 用户不存在，userId设为null
      validUserId = null;
      finalAuthorName = "特殊用户";
      console.log('用户不存在，标记为特殊用户');
    }

    // 创建资源记录
    const newResource = await prisma.resource.create({
      data: {
        title,
        description,
        price,
        authorName: finalAuthorName,
        fileType: finalFileType,
        fileSize: fileSizeMB,
        fileUrl,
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
      createdAt: newResource.createdAt.toISOString(),
      updatedAt: newResource.updatedAt.toISOString(),
    };

    return NextResponse.json({
      success: true,
      message: "资源上传成功，已真实入库！",
      data: serializedResource,
    });
  } catch (error) {
    console.error("资源入库失败:", error);
    return NextResponse.json(
      {
        success: false,
        message: "系统繁忙，物理文件保存失败",
      },
      { status: 500 },
    );
  }
}
