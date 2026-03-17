import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";
import { permissionModules } from "@/config/permission-modules";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "无权限访问" },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "20");

    const where: any = {};
    if (status && status !== "all") {
      where.status = status;
    }

    const [requests, total] = await Promise.all([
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
      return {
        id: req.id,
        permissionId: req.permissionId,
        permissionName: permission?.name || req.permissionId,
        moduleName: permission?.moduleName || "其他",
        reason: req.reason,
        status: req.status,
        createdAt: req.createdAt,
        reviewedAt: req.reviewedAt,
        reviewNote: req.reviewNote,
        user: {
          id: req.requester.id,
          username: req.requester.username,
          nickname: req.requester.userProfile?.nickname || req.requester.username,
          avatar: req.requester.userProfile?.avatar,
        },
        reviewer: req.reviewer
          ? {
              id: req.reviewer.id,
              username: req.reviewer.username,
              nickname: req.reviewer.userProfile?.nickname || req.reviewer.username,
            }
          : null,
      };
    });

    return NextResponse.json({
      success: true,
      requests: formattedRequests,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("获取权限申请列表失败:", error);
    return NextResponse.json(
      { success: false, message: "获取申请列表失败" },
      { status: 500 },
    );
  }
}
