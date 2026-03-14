import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

// 验证管理员权限
async function verifyAdmin(request: NextRequest) {
  const cookieStore = await cookies();
  const adminId = await parseUserIdFromCookie(
    cookieStore.get("zhige_token")?.value,
  );

  if (!adminId) {
    return { success: false, message: "未登录", status: 401 };
  }

  const admin = await db.user.findUnique({
    where: { id: adminId },
    include: {
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });

  if (!admin) {
    return { success: false, message: "用户不存在", status: 404 };
  }

  // 从UserRole表中获取用户角色
  let adminRole = "user";
  if (admin.userRoles && admin.userRoles.length > 0) {
    const roleIds = admin.userRoles.map((ur) => ur.role.roleId);
    if (roleIds.includes("super_admin")) {
      adminRole = "super_admin";
    } else if (roleIds.includes("admin")) {
      adminRole = "admin";
    }
  }

  if (adminRole !== "admin" && adminRole !== "super_admin") {
    return { success: false, message: "权限不足", status: 403 };
  }

  return { success: true, adminId, adminRole };
}

// 导出用户数据为CSV
export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAdmin(request);
    if (!auth.success) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status },
      );
    }

    // 获取查询参数
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || "";
    const status = searchParams.get("status") || "";
    const startJoinedDate = searchParams.get("startJoinedDate") || "";
    const endJoinedDate = searchParams.get("endJoinedDate") || "";

    // 构建查询条件
    const where: any = {};

    if (search) {
      where.OR = [
        { username: { contains: search, mode: "insensitive" } },
        {
          userProfile: { nickname: { contains: search, mode: "insensitive" } },
        },
        { userProfile: { email: { contains: search, mode: "insensitive" } } },
      ];
    }

    if (role) {
      where.role = role;
    }

    if (status) {
      if (status === "banned") {
        where.status = "banned";
      } else if (status === "active") {
        where.status = "active";
      } else if (status === "warning") {
        where.status = "warning";
      }
    }

    // 注册日期范围筛选
    if (startJoinedDate) {
      where.createdAt = {
        ...where.createdAt,
        gte: new Date(startJoinedDate),
      };
    }
    if (endJoinedDate) {
      where.createdAt = {
        ...where.createdAt,
        lte: new Date(endJoinedDate + "T23:59:59"),
      };
    }

    // 获取用户数据
    const users = await db.user.findMany({
      where,
      include: {
        userProfile: {
          select: {
            nickname: true,
            avatar: true,
            level: true,
            points: true,
            updatedAt: true,
            email: true,
            phone: true,
          },
        },
        _count: {
          select: {
            posts: true,
            resources: true,
            downloadRecords: true,
            followers: true,
            following: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // 生成CSV内容
    const csvHeaders = [
      "用户名",
      "昵称",
      "角色",
      "等级",
      "积分",
      "邮箱",
      "手机",
      "状态",
      "注册时间",
      "最后活跃",
      "帖子数",
      "资源数",
      "下载数",
      "粉丝数",
      "关注数",
    ];

    const csvRows = users.map((user) => [
      user.username,
      user.userProfile?.nickname || "",
      getRoleName(user.role),
      user.userProfile?.level || 0,
      user.userProfile?.points || 0,
      user.userProfile?.email || "",
      user.userProfile?.phone || "",
      getUserStatus(user.status),
      formatDate(user.createdAt),
      formatDate(user.userProfile?.updatedAt || user.updatedAt),
      user._count.posts || 0,
      user._count.resources || 0,
      user._count.downloadRecords || 0,
      user._count.followers || 0,
      user._count.following || 0,
    ]);

    // 组合CSV内容
    const csvContent = [
      csvHeaders.join(","),
      ...csvRows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    // 创建响应
    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename=users_${new Date().toISOString().split("T")[0]}.csv`,
      },
    });
  } catch (error) {
    console.error("导出用户数据失败:", error);
    return NextResponse.json(
      { success: false, message: "导出用户数据失败" },
      { status: 500 },
    );
  }
}

function getRoleName(role: string): string {
  const roleMap: Record<string, string> = {
    user: "普通用户",
    creator: "创作者",
    admin: "管理员",
    super_admin: "超级管理员",
  };
  return roleMap[role] || role;
}

function getUserStatus(status: string | undefined): string {
  const statusMap: Record<string, string> = {
    active: "正常",
    warning: "警告",
    banned: "禁用",
  };
  return statusMap[status || ""] || "未知";
}

function formatDate(date: Date | string): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}
