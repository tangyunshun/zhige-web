import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 批量提交权限申请
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { requests } = body;

    // 验证请求数据
    if (!Array.isArray(requests) || requests.length === 0) {
      return NextResponse.json(
        { success: false, message: "请至少选择一个权限进行申请" },
        { status: 400 }
      );
    }

    // 验证每个申请
    for (const req of requests) {
      if (!req.permissionId || !req.reason || !req.duration) {
        return NextResponse.json(
          { success: false, message: "请填写所有必填项" },
          { status: 400 }
        );
      }
      if (req.reason.trim().length < 10) {
        return NextResponse.json(
          { success: false, message: "申请理由至少需要10个字符" },
          { status: 400 }
        );
      }
    }

    // 获取token
    const token = request.cookies.get("zhige_token")?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    // 解析token
    const decoded = decodeURIComponent(token);
    const parts = decoded.split(":");
    const userId = parts[0];

    // 检查用户是否存在
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 }
      );
    }

    // 获取用户角色
    const userRoles = await prisma.userRole.findMany({
      where: { userId: userId },
      include: { role: true },
    });

    const userRoleIds = userRoles.map((ur) => ur.roleId);

    // 超级管理员和管理员不需要申请
    if (userRoleIds.includes("super_admin") || userRoleIds.includes("admin")) {
      return NextResponse.json(
        { success: false, message: "您已拥有所有权限" },
        { status: 400 }
      );
    }

    const results = [];
    const successRequests = [];

    // 处理每个申请
    for (const req of requests) {
      try {
        // 检查是否已有待审核的申请
        const existingPending = await prisma.permissionRequest.findFirst({
          where: {
            userId: userId,
            permissionId: req.permissionId,
            status: "pending",
          },
        });

        if (existingPending) {
          results.push({
            permissionId: req.permissionId,
            success: false,
            message: "该权限申请正在审核中",
          });
          continue;
        }

        // 检查是否已有该权限
        const existingPermission = await prisma.rolePermission.findFirst({
          where: {
            roleId: {
              in: userRoleIds,
            },
            permissionId: req.permissionId,
          },
        });

        if (existingPermission) {
          results.push({
            permissionId: req.permissionId,
            success: false,
            message: "您已拥有该权限",
          });
          continue;
        }

        // 检查是否有有效的临时权限
        const existingTempPermission = await prisma.userTemporaryPermission.findFirst({
          where: {
            userId: userId,
            permissionId: req.permissionId,
            isActive: true,
            expiresAt: {
              gt: new Date(),
            },
          },
        });

        if (existingTempPermission) {
          results.push({
            permissionId: req.permissionId,
            success: false,
            message: "您已拥有该权限",
          });
          continue;
        }

        // 创建申请记录
        const permissionRequest = await prisma.permissionRequest.create({
          data: {
            userId: userId,
            permissionId: req.permissionId,
            reason: req.reason.trim(),
            status: "pending",
          },
        });

        successRequests.push({
          permissionId: req.permissionId,
          requestId: permissionRequest.id,
        });

        results.push({
          permissionId: req.permissionId,
          success: true,
          message: "申请提交成功",
          requestId: permissionRequest.id,
        });
      } catch (error) {
        console.error(`处理权限 ${req.permissionId} 申请失败:`, error);
        results.push({
          permissionId: req.permissionId,
          success: false,
          message: "申请提交失败",
        });
      }
    }

    // 如果有成功提交的申请，发送通知给管理员
    if (successRequests.length > 0) {
      const admins = await prisma.userRole.findMany({
        where: {
          roleId: {
            in: ["super_admin", "admin"],
          },
        },
        select: { userId: true },
      });

      if (admins.length > 0) {
        await prisma.notification.createMany({
          data: admins.map((admin) => ({
            userId: admin.userId,
            type: "permission_request",
            title: "新的权限申请",
            content: `用户 ${user.username} 申请了 ${successRequests.length} 个新权限，请及时审核`,
            isRead: false,
            link: "/admin/permissions/requests",
          })),
        });
      }
    }

    const allSuccess = results.every((r) => r.success);
    const allFailed = results.every((r) => !r.success);

    return NextResponse.json({
      success: !allFailed,
      message: allSuccess
        ? "所有申请提交成功"
        : allFailed
        ? "所有申请提交失败"
        : `成功提交 ${successRequests.length} 个申请，${results.length - successRequests.length} 个失败`,
      results,
    });
  } catch (error) {
    console.error("批量提交权限申请失败:", error);
    return NextResponse.json(
      { success: false, message: "提交申请失败，请重试" },
      { status: 500 }
    );
  }
}
