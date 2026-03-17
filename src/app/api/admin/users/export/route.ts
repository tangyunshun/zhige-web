import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  try {
    const admin = await getAuthUser();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (admin.role !== "admin" && admin.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || "";
    const status = searchParams.get("status") || "";
    const startJoinedDate = searchParams.get("startJoinedDate") || "";
    const endJoinedDate = searchParams.get("endJoinedDate") || "";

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
      where.userRoles = {
        some: { roleId: role },
      };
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

    const users = await db.user.findMany({
      where,
      select: {
        id: true,
        username: true,
        status: true,
        createdAt: true,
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
        userRoles: {
          include: {
            role: true,
          },
          where: {
            role: {
              isActive: true,
            },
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

    const csvRows = users.map((user) => {
      let userRole = "user";
      if (user.userRoles && user.userRoles.length > 0) {
        const roleIds = user.userRoles.map((ur) => ur.role.roleId);
        if (roleIds.includes("super_admin")) {
          userRole = "super_admin";
        } else if (roleIds.includes("admin")) {
          userRole = "admin";
        } else if (roleIds.includes("creator")) {
          userRole = "creator";
        } else if (roleIds.includes("vip")) {
          userRole = "vip";
        }
      }

      return [
        user.username,
        user.userProfile?.nickname || "",
        getRoleName(userRole),
        user.userProfile?.level || 0,
        user.userProfile?.points || 0,
        user.userProfile?.email || "",
        user.userProfile?.phone || "",
        getUserStatus(user.status),
        formatDate(user.createdAt),
        formatDate(user.userProfile?.updatedAt || user.createdAt),
        user._count.posts || 0,
        user._count.resources || 0,
        user._count.downloadRecords || 0,
        user._count.followers || 0,
        user._count.following || 0,
      ];
    });

    const csvContent = [
      csvHeaders.join(","),
      ...csvRows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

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
    vip: "VIP会员",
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
