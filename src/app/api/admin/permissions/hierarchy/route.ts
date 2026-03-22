import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import {
  PERMISSION_HIERARCHY,
  PERMISSION_INHERITANCE,
  getChildPermissions,
  getParentPermission,
  getAncestorPermissions,
  getDescendantPermissions,
  permissionContains,
  calculateEffectivePermissions,
  hasPermissionWithInheritance,
  getPermissionDisplayInfo,
} from "@/lib/permission-hierarchy";

// 获取权限层级结构
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 }
      );
    }

    const userRoles = user.userRoles?.map((ur) => ur.role.roleId) || [];

    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
      return NextResponse.json(
        { success: false, error: "权限不足" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const permissionId = searchParams.get("permissionId");
    const action = searchParams.get("action");

    // 获取特定权限的层级信息
    if (permissionId) {
      const hierarchyInfo = {
        permissionId,
        parent: getParentPermission(permissionId),
        children: getChildPermissions(permissionId),
        ancestors: getAncestorPermissions(permissionId),
        descendants: getDescendantPermissions(permissionId),
        displayInfo: getPermissionDisplayInfo(permissionId),
      };

      return NextResponse.json({
        success: true,
        data: hierarchyInfo,
      });
    }

    // 执行特定操作
    if (action) {
      const userPermissions = searchParams.get("userPermissions")?.split(",") || [];

      switch (action) {
        case "calculateEffective":
          return NextResponse.json({
            success: true,
            data: {
              originalPermissions: userPermissions,
              effectivePermissions: calculateEffectivePermissions(userPermissions),
            },
          });

        case "checkPermission":
          const requiredPermission = searchParams.get("requiredPermission");
          if (!requiredPermission) {
            return NextResponse.json(
              { success: false, error: "缺少requiredPermission参数" },
              { status: 400 }
            );
          }
          return NextResponse.json({
            success: true,
            data: {
              hasPermission: hasPermissionWithInheritance(
                userPermissions,
                requiredPermission
              ),
              userPermissions,
              requiredPermission,
            },
          });

        default:
          return NextResponse.json(
            { success: false, error: "未知的action" },
            { status: 400 }
          );
      }
    }

    // 返回完整的权限层级结构
    return NextResponse.json({
      success: true,
      data: {
        hierarchy: PERMISSION_HIERARCHY,
        inheritance: PERMISSION_INHERITANCE,
      },
    });
  } catch (error) {
    console.error("获取权限层级结构失败:", error);
    return NextResponse.json(
      { success: false, error: "获取权限层级结构失败" },
      { status: 500 }
    );
  }
}

// 验证权限层级关系
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 }
      );
    }

    const userRoles = user.userRoles?.map((ur) => ur.role.roleId) || [];

    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
      return NextResponse.json(
        { success: false, error: "权限不足" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { permissions } = body;

    if (!Array.isArray(permissions)) {
      return NextResponse.json(
        { success: false, error: "permissions必须是数组" },
        { status: 400 }
      );
    }

    // 分析权限层级关系
    const analysis = {
      totalPermissions: permissions.length,
      rootPermissions: [] as string[],
      leafPermissions: [] as string[],
      redundantPermissions: [] as string[],
      missingParentPermissions: [] as string[],
      permissionChains: {} as Record<string, string[]>,
    };

    for (const permission of permissions) {
      const parent = getParentPermission(permission);
      const children = getChildPermissions(permission);

      // 根权限（没有父权限）
      if (!parent) {
        analysis.rootPermissions.push(permission);
      }

      // 叶子权限（没有子权限）
      if (children.length === 0) {
        analysis.leafPermissions.push(permission);
      }

      // 检查是否缺少父权限
      if (parent && !permissions.includes(parent)) {
        analysis.missingParentPermissions.push(parent);
      }

      // 检查冗余权限（如果拥有父权限，子权限就是冗余的）
      if (parent && permissions.includes(parent)) {
        analysis.redundantPermissions.push(permission);
      }

      // 权限链
      analysis.permissionChains[permission] = getAncestorPermissions(permission);
    }

    return NextResponse.json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    console.error("验证权限层级关系失败:", error);
    return NextResponse.json(
      { success: false, error: "验证权限层级关系失败" },
      { status: 500 }
    );
  }
}
