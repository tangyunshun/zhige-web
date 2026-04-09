import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth-utils";

// GET - 获取待审核的资源列表
export async function GET(request: NextRequest) {
  try {
    console.log("[Audit API] 开始获取审核列表...");

    // 验证管理员权限
    const user = await getAuthUser();
    console.log("[Audit API] 获取用户:", user ? user.username : "未登录");

    if (!user) {
      console.log("[Audit API] 用户未登录");
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      console.log("[Audit API] 用户权限不足:", user.role);
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    // 获取查询参数
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "20");
    const search = searchParams.get("search") || "";
    const fileType = searchParams.get("fileType") || "";

    console.log("[Audit API] 查询参数:", { page, pageSize, search, fileType });

    // 构建查询条件 - 只查询待审核的资源（status = 'pending'）
    const where: any = {
      status: "pending",
    };

    // 搜索条件
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    // 文件类型筛选
    if (fileType) {
      where.fileType = fileType;
    }

    console.log("[Audit API] 查询条件:", JSON.stringify(where));

    // 获取总数
    const total = await prisma.resource.count({ where });
    console.log("[Audit API] 总数:", total);

    // 获取资源列表（包含关联数据）
    const resources = await prisma.resource.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            createdAt: true,
            userProfile: {
              select: {
                nickname: true,
                avatar: true,
              },
            },
          },
        },
        resourceTags: {
          include: {
            tag: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    console.log("[Audit API] 获取到资源数量:", resources.length);

    // 格式化数据
    const formattedResources = resources.map((resource) => {
      // 计算风险分数（根据文件大小、价格、用户信用等）
      let riskScore = 0;
      const riskTags: string[] = [];

      // 新用户风险
      const userCreatedAt = resource.user?.createdAt;
      if (userCreatedAt) {
        const daysSinceCreated =
          (Date.now() - new Date(userCreatedAt).getTime()) /
          (1000 * 60 * 60 * 24);
        if (daysSinceCreated < 7) {
          riskScore += 20;
          riskTags.push("新用户");
        }
      }

      // 免费资源风险
      const priceNum = Number(resource.price);
      if (priceNum === 0) {
        riskScore += 15;
        riskTags.push("免费资源");
      }

      // 大文件风险
      const fileSize = parseInt(resource.fileSize);
      if (fileSize > 100 * 1024 * 1024) {
        // 大于 100MB
        riskScore += 10;
        riskTags.push("大文件");
      }

      // 确保风险分数在合理范围
      riskScore = Math.max(0, Math.min(100, riskScore));

      return {
        id: `RES-${resource.id}`,
        resourceId: resource.id,
        title: resource.title,
        type: mapFileType(resource.fileType),
        uploader: {
          id: resource.userId || "",
          name:
            resource.user?.userProfile?.nickname ||
            resource.user?.username ||
            "匿名用户",
          avatar:
            resource.user?.userProfile?.avatar ||
            resource.user?.username?.charAt(0).toUpperCase() ||
            "U",
          isVip: false, // 暂时简化，后续可以根据其他字段判断
          creditScore: 100 - riskScore, // 信用分数
        },
        price: priceNum,
        size: formatFileSize(resource.fileSize),
        submitTime: formatDateTime(resource.createdAt),
        status: resource.isPublished ? "approved" : "pending",
        riskScore,
        riskTags,
        sensitiveWords: [], // 暂时为空，后续可以添加敏感词检测
        downloadCount: resource.downloads || 0,
        previewAvailable: canPreview(resource.fileType),
        category: "未分类", // 后续可以添加分类
        description: resource.description || "",
        tags: resource.resourceTags.map((rt) => rt.tag.name),
      };
    });

    const result = {
      success: true,
      data: {
        list: formattedResources,
        total,
        page,
        pageSize,
      },
    };

    console.log("[Audit API] 返回数据:", {
      success: true,
      total,
      listLength: formattedResources.length,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("[Audit API] 获取审核列表失败:", error);
    console.error(
      "[Audit API] 错误详情:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { success: false, message: "获取审核列表失败" },
      { status: 500 },
    );
  }
}

// POST - 审核资源（通过/拒绝）
export async function POST(request: NextRequest) {
  try {
    // 验证管理员权限
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { resourceId, action, rejectReason } = body;

    if (!resourceId) {
      return NextResponse.json(
        { success: false, message: "资源 ID 不能为空" },
        { status: 400 },
      );
    }

    if (!action || !["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { success: false, message: "操作类型无效" },
        { status: 400 },
      );
    }

    // 检查资源是否存在
    const resource = await prisma.resource.findUnique({
      where: { id: parseInt(resourceId) },
    });

    if (!resource) {
      return NextResponse.json(
        { success: false, message: "资源不存在" },
        { status: 404 },
      );
    }

    // 执行审核操作
    if (action === "approve") {
      // 通过审核：设置 status 为 approved，同时设置 isPublished 为 true（已上架）
      await prisma.resource.update({
        where: { id: parseInt(resourceId) },
        data: {
          status: "approved",
          isPublished: true,
        },
      });

      return NextResponse.json({
        success: true,
        message: "审核通过",
        data: {
          resourceId,
          action: "approve",
        },
      });
    } else {
      // 拒绝审核：保持 status 为 pending，isPublished 为 false
      await prisma.resource.update({
        where: { id: parseInt(resourceId) },
        data: {
          isPublished: false,
        },
      });

      return NextResponse.json({
        success: true,
        message: "已拒绝",
        data: {
          resourceId,
          action: "reject",
          reason: rejectReason || "",
        },
      });
    }
  } catch (error) {
    console.error("审核资源失败:", error);
    return NextResponse.json(
      { success: false, message: "审核资源失败" },
      { status: 500 },
    );
  }
}

// 辅助函数：映射文件类型
function mapFileType(
  fileType: string,
): "pdf" | "figma" | "zip" | "video" | "code" | "image" {
  const type = fileType.toLowerCase();
  if (type.includes("pdf")) return "pdf";
  if (type.includes("fig") || type.includes("sketch")) return "figma";
  if (type.includes("video") || type.includes("mp4") || type.includes("avi"))
    return "video";
  if (
    type.includes("code") ||
    type.includes("zip") ||
    type.includes("rar") ||
    type.includes("7z")
  )
    return "code";
  if (type.includes("image") || type.includes("jpg") || type.includes("png"))
    return "image";
  return "zip";
}

// 辅助函数：格式化文件大小
function formatFileSize(size: string): string {
  const numSize = parseInt(size);
  if (isNaN(numSize)) return "未知";

  if (numSize < 1024) {
    return `${numSize} B`;
  } else if (numSize < 1024 * 1024) {
    return `${(numSize / 1024).toFixed(1)} KB`;
  } else if (numSize < 1024 * 1024 * 1024) {
    return `${(numSize / (1024 * 1024)).toFixed(1)} MB`;
  } else {
    return `${(numSize / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  }
}

// 辅助函数：格式化日期时间
function formatDateTime(date: Date): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

// 辅助函数：判断是否可以预览
function canPreview(fileType: string): boolean {
  const type = fileType.toLowerCase();
  return (
    type.includes("pdf") ||
    type.includes("image") ||
    type.includes("jpg") ||
    type.includes("png") ||
    type.includes("code")
  );
}
