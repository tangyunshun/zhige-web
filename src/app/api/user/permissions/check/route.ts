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
        temporaryPermissions: {
          where: {
            permissionId: permissionId,
            isActive: true,
            AND: [
              {
                OR: [
                  { effectiveAt: null }, // 立即生效
                  { effectiveAt: { lte: new Date() } }, // 已到生效时间
                ],
              },
              {
                OR: [
                  { expiresAt: null }, // 永久权限
                  { expiresAt: { gt: new Date() } }, // 未过期的临时权限
                ],
              },
            ],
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

    // 检查是否有被收回的权限（优先检查，如果被收回则不允许使用）
    const revokedRequest = await prisma.permissionRequest.findFirst({
      where: {
        userId: userId,
        permissionId: permissionId,
        status: "revoked",
      },
      orderBy: {
        reviewedAt: "desc",
      },
    });

    if (revokedRequest) {
      return NextResponse.json({
        hasPermission: false,
        status: "revoked",
        rejectReason: revokedRequest.reviewNote || "权限已被收回",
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

    // 检查用户是否有临时权限
    if (user.temporaryPermissions.length > 0) {
      const tempPerm = user.temporaryPermissions[0];
      const now = new Date();

      // 检查是否是周期性权限
      if (tempPerm.isRecurring && tempPerm.recurrenceRule) {
        try {
          const rule = JSON.parse(tempPerm.recurrenceRule);
          const { isRecurringPermissionEffective } = await import("@/lib/permission-time");

          if (isRecurringPermissionEffective(rule, now)) {
            return NextResponse.json({
              hasPermission: true,
              status: "granted",
              isRecurring: true,
              expiresAt: tempPerm.expiresAt,
            });
          } else {
            // 周期性权限今天不生效
            return NextResponse.json({
              hasPermission: false,
              status: "inactive",
              isRecurring: true,
              message: "该权限在今日不生效",
            });
          }
        } catch {
          // 解析失败，按普通权限处理
          return NextResponse.json({
            hasPermission: true,
            status: "granted",
            expiresAt: tempPerm.expiresAt,
          });
        }
      }

      return NextResponse.json({
        hasPermission: true,
        status: "granted",
        expiresAt: tempPerm.expiresAt,
        effectiveAt: tempPerm.effectiveAt,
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

    // 检查是否有待审核的申请
    const pendingRequest = await prisma.permissionRequest.findFirst({
      where: {
        userId: userId,
        permissionId: permissionId,
        status: "pending",
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (pendingRequest) {
      return NextResponse.json({
        hasPermission: false,
        status: "pending",
        requestId: pendingRequest.id,
      });
    }

    // 检查是否有被驳回的申请
    const rejectedRequest = await prisma.permissionRequest.findFirst({
      where: {
        userId: userId,
        permissionId: permissionId,
        status: "rejected",
      },
      orderBy: {
        reviewedAt: "desc",
      },
    });

    if (rejectedRequest) {
      return NextResponse.json({
        hasPermission: false,
        status: "rejected",
        rejectReason: rejectedRequest.reviewNote || "申请未通过",
      });
    }

    // 检查是否有已过期的权限
    const expiredRequest = await prisma.permissionRequest.findFirst({
      where: {
        userId: userId,
        permissionId: permissionId,
        status: "expired",
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (expiredRequest) {
      return NextResponse.json({
        hasPermission: false,
        status: "expired",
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
