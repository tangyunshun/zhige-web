import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isBasicPermission, isCreatorPermission } from "@/config/permission-modules";

// 检查用户是否拥有指定权限
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const permissionId = searchParams.get("permissionId");

    if (!permissionId) {
      return NextResponse.json(
        { error: "缺少权限ID参数", hasPermission: false, status: "denied" },
        { status: 400 }
      );
    }

    // 获取token
    const token = request.cookies.get("zhige_token")?.value;
    
    if (!token) {
      // 游客没有任何权限
      return NextResponse.json(
        { hasPermission: false, status: "denied", isGuest: true },
        { status: 200 }
      );
    }

    // 解析token
    const decoded = decodeURIComponent(token);
    const parts = decoded.split(":");
    const userId = parts[0];

    // 获取用户信息和角色
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });
    
    if (!user) {
      return NextResponse.json(
        { hasPermission: false, status: "denied" },
        { status: 200 }
      );
    }

    // 获取用户的所有角色ID
    const userRoleIds = user.userRoles.map((ur) => ur.roleId);

    // 超级管理员和管理员拥有所有权限
    if (
      userRoleIds.includes("super_admin") ||
      userRoleIds.includes("admin")
    ) {
      return NextResponse.json({
        hasPermission: true,
        status: "granted",
      });
    }



    // 检查是否是基础权限（注册用户自动拥有）
    if (isBasicPermission(permissionId)) {
      return NextResponse.json({
        hasPermission: true,
        status: "granted",
        isBasic: true,
      });
    }

    // 检查用户是否是创作者且该权限是创作者权限
    if (userRoleIds.includes("creator") && isCreatorPermission(permissionId)) {
      return NextResponse.json({
        hasPermission: true,
        status: "granted",
        isCreator: true,
      });
    }



    // 检查用户的角色权限
    const rolePermission = await prisma.rolePermission.findFirst({
      where: {
        roleId: {
          in: userRoleIds,
        },
        permissionId: permissionId,
      },
    });

    if (rolePermission) {
      return NextResponse.json({
        hasPermission: true,
        status: "granted",
      });
    }



    // 无权限，可申请
    return NextResponse.json({
      hasPermission: false,
      status: "denied",
    });
  } catch (error) {
    console.error("检查权限失败:", error);
    return NextResponse.json(
      { hasPermission: false, status: "denied", error: "检查权限失败", details: String(error) },
      { status: 200 }
    );
  }
}
