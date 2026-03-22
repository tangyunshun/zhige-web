import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";
import { calculateEffectivePermissions, getDescendantPermissions } from "@/lib/permission-hierarchy";

// 批量权限操作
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
      const rolePermissions = await db.rolePermission.findMany({
        where: {
          permissionId: "permission:update",
          roleId: {
            in: userRoles,
          },
        },
      });

      if (rolePermissions.length === 0) {
        return NextResponse.json(
          { success: false, error: "权限不足" },
          { status: 403 }
        );
      }
    }

    const body = await request.json();
    const {
      action, // 'grant' | 'revoke' | 'replace'
      targetType, // 'role' | 'user'
      targetIds, // string[]
      permissionIds, // string[]
      options = {},
    } = body;

    if (!action || !targetType || !Array.isArray(targetIds) || !Array.isArray(permissionIds)) {
      return NextResponse.json(
        { success: false, error: "缺少必要参数" },
        { status: 400 }
      );
    }

    if (!['grant', 'revoke', 'replace'].includes(action)) {
      return NextResponse.json(
        { success: false, error: "action必须是 'grant', 'revoke' 或 'replace'" },
        { status: 400 }
      );
    }

    if (!['role', 'user'].includes(targetType)) {
      return NextResponse.json(
        { success: false, error: "targetType必须是 'role' 或 'user'" },
        { status: 400 }
      );
    }

    if (targetIds.length === 0) {
      return NextResponse.json(
        { success: false, error: "至少需要选择一个目标" },
        { status: 400 }
      );
    }

    if (permissionIds.length === 0) {
      return NextResponse.json(
        { success: false, error: "至少需要选择一个权限" },
        { status: 400 }
      );
    }

    const results = {
      success: [] as string[],
      failed: [] as { targetId: string; error: string }[],
      totalProcessed: 0,
      details: [] as any[],
    };

    // 处理每个目标
    for (const targetId of targetIds) {
      try {
        let detail: any = { targetId, action, permissions: [] };

        if (targetType === 'role') {
          // 检查角色是否存在
          const role = await db.roleConfig.findUnique({
            where: { roleId: targetId },
          });

          if (!role) {
            results.failed.push({ targetId, error: "角色不存在" });
            continue;
          }

          if (action === 'replace') {
            // 替换权限：先删除所有权限，再添加新权限
            await db.rolePermission.deleteMany({
              where: { roleId: targetId },
            });
            detail.previousPermissions = [];
          }

          // 处理权限（包括层级继承）
          const effectivePermissions = options.includeHierarchy
            ? calculateEffectivePermissions(permissionIds)
            : permissionIds;

          for (const permissionId of effectivePermissions) {
            const existing = await db.rolePermission.findUnique({
              where: {
                roleId_permissionId: {
                  roleId: targetId,
                  permissionId,
                },
              },
            });

            if (action === 'revoke') {
              if (existing) {
                await db.rolePermission.delete({
                  where: {
                    roleId_permissionId: {
                      roleId: targetId,
                      permissionId,
                    },
                  },
                });
                detail.permissions.push({ permissionId, action: 'revoked' });
              }
            } else if (action === 'grant' || action === 'replace') {
              if (!existing) {
                await db.rolePermission.create({
                  data: {
                    roleId: targetId,
                    permissionId,
                  },
                });
                detail.permissions.push({ permissionId, action: 'granted' });
              } else {
                detail.permissions.push({ permissionId, action: 'already_exists' });
              }
            }
          }
        } else if (targetType === 'user') {
          // 检查用户是否存在
          const targetUser = await db.user.findUnique({
            where: { id: targetId },
          });

          if (!targetUser) {
            results.failed.push({ targetId, error: "用户不存在" });
            continue;
          }

          // 处理权限（包括层级继承）
          const effectivePermissions = options.includeHierarchy
            ? calculateEffectivePermissions(permissionIds)
            : permissionIds;

          for (const permissionId of effectivePermissions) {
            const existing = await db.userTemporaryPermission.findFirst({
              where: {
                userId: targetId,
                permissionId,
                isActive: true,
              },
            });

            if (action === 'revoke') {
              if (existing) {
                await db.userTemporaryPermission.update({
                  where: { id: existing.id },
                  data: {
                    isActive: false,
                    expiresAt: new Date(),
                  },
                });
                detail.permissions.push({ permissionId, action: 'revoked' });
              }
            } else if (action === 'grant' || action === 'replace') {
              if (!existing) {
                await db.userTemporaryPermission.create({
                  data: {
                    userId: targetId,
                    permissionId,
                    expiresAt: options.expiresAt || null,
                    isActive: true,
                    grantedBy: user.id,
                    reason: options.reason || `批量${action === 'grant' ? '授予' : '替换'}权限`,
                  },
                });
                detail.permissions.push({ permissionId, action: 'granted' });
              } else if (action === 'replace') {
                // 更新现有权限的过期时间
                await db.userTemporaryPermission.update({
                  where: { id: existing.id },
                  data: {
                    expiresAt: options.expiresAt || null,
                    reason: options.reason || `批量替换权限`,
                  },
                });
                detail.permissions.push({ permissionId, action: 'updated' });
              } else {
                detail.permissions.push({ permissionId, action: 'already_exists' });
              }
            }
          }
        }

        results.success.push(targetId);
        results.details.push(detail);
        results.totalProcessed++;
      } catch (error) {
        console.error(`处理目标 ${targetId} 失败:`, error);
        results.failed.push({
          targetId,
          error: error instanceof Error ? error.message : "处理失败",
        });
      }
    }

    // 创建操作日志
    await db.permissionLog.create({
      data: {
        userId: user.id,
        action: `batch_${action}`,
        description: `批量${action}操作：目标类型=${targetType}, 目标数量=${targetIds.length}, 权限数量=${permissionIds.length}`,
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    });

    return NextResponse.json({
      success: true,
      message: `批量操作完成：成功 ${results.success.length} 个，失败 ${results.failed.length} 个`,
      data: results,
    });
  } catch (error) {
    console.error("批量权限操作失败:", error);
    return NextResponse.json(
      { success: false, error: "批量权限操作失败" },
      { status: 500 }
    );
  }
}

// 获取批量操作历史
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
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "20");
    const action = searchParams.get("action");

    const where: any = {
      action: {
        startsWith: 'batch_',
      },
    };

    if (action) {
      where.action = action;
    }

    const [logs, total] = await Promise.all([
      db.permissionLog.findMany({
        where,
        orderBy: {
          createdAt: 'desc',
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          user: {
            select: {
              id: true,
              username: true,
            },
          },
        },
      }),
      db.permissionLog.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        logs,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      },
    });
  } catch (error) {
    console.error("获取批量操作历史失败:", error);
    return NextResponse.json(
      { success: false, error: "获取批量操作历史失败" },
      { status: 500 }
    );
  }
}