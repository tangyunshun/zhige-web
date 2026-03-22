import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";
import { permissionModules } from "@/config/permission-modules";

export async function GET(request: NextRequest) {
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.PERMISSION.AUDIT,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, message: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");

    const where: any = {};
    if (status && status !== "all") {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { requester: { username: { contains: search } } },
        { requester: { userProfile: { nickname: { contains: search } } } },
        { permissionId: { contains: search } },
        { reason: { contains: search } },
      ];
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    const [requests, total, statsData, totalAllTime] = await Promise.all([
      db.permissionRequest.findMany({
        where,
        include: {
          requester: {
            select: {
              id: true,
              username: true,
              userProfile: {
                select: {
                  nickname: true,
                  avatar: true,
                },
              },
              userRoles: {
                include: {
                  role: {
                    select: {
                      roleId: true,
                      name: true,
                    },
                  },
                },
              },
            },
          },
          reviewer: {
            select: {
              id: true,
              username: true,
              userProfile: {
                select: {
                  nickname: true,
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
      }),
      db.permissionRequest.count({ where }),
      db.permissionRequest.groupBy({
        by: ["status"],
        where,
        _count: {
          id: true,
        },
      }),
      db.permissionRequest.count(),
    ]);

    const allPermissions = permissionModules.flatMap((module) =>
      module.permissions.map((p) => ({
        id: p.id,
        name: p.name,
        moduleName: module.name,
      })),
    );

    const formattedRequests = requests.map((req) => {
      const permission = allPermissions.find((p) => p.id === req.permissionId);

      let userRole = "user";
      if (req.requester.userRoles && req.requester.userRoles.length > 0) {
        const roleIds = req.requester.userRoles.map((ur) => ur.role.roleId);
        if (roleIds.includes("super_admin")) {
          userRole = "super_admin";
        } else if (roleIds.includes("admin")) {
          userRole = "admin";
        } else if (roleIds.includes("creator")) {
          userRole = "creator";
        }
      }

      return {
        id: req.id,
        userId: req.requester.id,
        userName: req.requester.userProfile?.nickname || req.requester.username,
        userRole: userRole,
        userAvatar: req.requester.userProfile?.avatar,
        permissionId: req.permissionId,
        permissionName: permission?.name || req.permissionId,
        reason: req.reason,
        duration: req.duration,
        status: req.status,
        createdAt: req.createdAt,
        reviewedAt: req.reviewedAt,
        reviewerId: req.reviewer?.id || null,
        reviewerName:
          req.reviewer?.userProfile?.nickname || req.reviewer?.username,
        reviewNote: req.reviewNote,
      };
    });

    const stats = {
      total: totalAllTime,
      pending:
        statsData.find((item) => item.status === "pending")?._count.id || 0,
      approved:
        statsData.find((item) => item.status === "approved")?._count.id || 0,
      rejected:
        statsData.find((item) => item.status === "rejected")?._count.id || 0,
      cancelled:
        statsData.find((item) => item.status === "cancelled")?._count.id || 0,
      revoked:
        statsData.find((item) => item.status === "revoked")?._count.id || 0,
    };

    return NextResponse.json({
      success: true,
      requests: formattedRequests,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
      stats,
    });
  } catch (error) {
    console.error("获取权限申请列表失败:", error);
    return NextResponse.json(
      { success: false, message: "获取申请列表失败" },
      { status: 500 },
    );
  }
}
