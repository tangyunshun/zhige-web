import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

function getRoleName(role: string): string {
  switch (role) {
    case "super_admin":
      return "超级管理员";
    case "admin":
      return "管理员";
    case "creator":
      return "创作者";
    case "user":
      return "普通用户";
    default:
      return "普通用户";
  }
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    if (!id) {
      return NextResponse.json(
        { success: false, message: "用户ID不能为空" },
        { status: 400 }
      );
    }

    // 获取用户详情
    const user = await db.user.findUnique({
      where: { id },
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
            deletionRequestedAt: true,
            bio: true,
            gender: true,
            tags: true,
          },
        },
        userRoles: {
          select: {
            roleId: true,
          },
        },
        riskScore: {
          select: {
            score: true,
            level: true,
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
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 }
      );
    }

    // 计算用户角色
    let userRole = "user";
    if (user.userRoles && user.userRoles.length > 0) {
      const roleIds = user.userRoles.map((ur) => ur.roleId);
      if (roleIds.includes("super_admin")) {
        userRole = "super_admin";
      } else if (roleIds.includes("admin")) {
        userRole = "admin";
      } else if (roleIds.includes("creator")) {
        userRole = "creator";
      }
    }

    // 格式化用户详情
    const formattedUser = {
      id: user.id,
      username: user.username,
      nickname: user.userProfile?.nickname || user.username,
      avatar: user.userProfile?.avatar,
      role: userRole,
      roleName: getRoleName(userRole),
      level: user.userProfile?.level || 1,
      points: user.userProfile?.points || 0,
      email: user.userProfile?.email,
      phone: user.userProfile?.phone,
      bio: user.userProfile?.bio,
      gender: user.userProfile?.gender === 1 ? "male" : user.userProfile?.gender === 2 ? "female" : user.userProfile?.gender === 3 ? "other" : undefined,
      tags: user.userProfile?.tags ? user.userProfile.tags.split(",") : [],
      lastActive: user.userProfile?.updatedAt || user.updatedAt || user.createdAt,
      joined: formatDate(user.createdAt),
      status: user.status || "active",
      riskScore: user.riskScore?.score || 0,
      riskLevel: user.riskScore?.level || "low",
      stats: {
        posts: user._count.posts || 0,
        resources: user._count.resources || 0,
        downloads: user._count.downloadRecords || 0,
        followers: user._count.followers || 0,
        following: user._count.following || 0,
      },
      riskStats: {
        anomalies: 0,
        violations: 0,
        reports: 0,
      },
    };

    return NextResponse.json({
      success: true,
      data: formattedUser,
    });
  } catch (error) {
    console.error("获取用户详情失败:", error);
    return NextResponse.json(
      { success: false, message: "获取用户详情失败" },
      { status: 500 }
    );
  }
}
