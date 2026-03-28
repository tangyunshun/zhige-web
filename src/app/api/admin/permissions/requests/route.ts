import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const where: any = {};

    if (status && status !== "all") {
      where.status = status;
    }

    if (search) {
      where.OR = [
        {
          user: {
            OR: [
              { username: { contains: search } },
              { userProfile: { nickname: { contains: search } } }
            ]
          }
        },
        { reason: { contains: search } }
      ];
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        if (end.getHours() === 0 && end.getMinutes() === 0 && end.getSeconds() === 0) {
          end.setHours(23, 59, 59, 999);
        }
        where.createdAt.lte = end;
      }
    }

    const [requests, total] = await Promise.all([
      prisma.permissionRequest.findMany({
        where,
        include: {
          user: {
            include: {
              userProfile: true
            }
          },
          reviewer: {
            include: {
              userProfile: true
            }
          }
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.permissionRequest.count({ where }),
    ]);

    const [statsTotal, statsPending, statsApproved, statsRejected, statsCancelled, statsRevoked] = await Promise.all([
      prisma.permissionRequest.count(),
      prisma.permissionRequest.count({ where: { status: "pending" } }),
      prisma.permissionRequest.count({ where: { status: "approved" } }),
      prisma.permissionRequest.count({ where: { status: "rejected" } }),
      prisma.permissionRequest.count({ where: { status: "cancelled" } }),
      prisma.permissionRequest.count({ where: { status: "revoked" } }),
    ]);

    const allPermissions = await prisma.permission.findMany();
    const permissionMap = new Map(allPermissions.map(p => [p.permissionId, p]));

    const formattedRequests = requests.map((req) => {
      const permission = permissionMap.get(req.permissionId);
      return {
        id: req.id,
        userId: req.userId,
        userName: req.user.userProfile?.nickname || req.user.username,
        userRole: req.user.role,
        permissionId: req.permissionId,
        permissionName: permission?.name || req.permissionId,
        permissionModule: permission?.module || "其他",
        reason: req.reason,
        duration: req.duration,
        status: req.status as "pending" | "approved" | "rejected" | "cancelled" | "revoked",
        createdAt: req.createdAt.toISOString(),
        reviewedAt: req.reviewedAt?.toISOString(),
        reviewedBy: req.reviewer?.userProfile?.nickname || req.reviewer?.username,
        reviewNote: req.reviewNote,
      };
    });

    return NextResponse.json({
      success: true,
      requests: formattedRequests,
      pagination: {
        page,
        pageSize,
        total
      },
      stats: {
        total: statsTotal,
        pending: statsPending,
        approved: statsApproved,
        rejected: statsRejected,
        cancelled: statsCancelled,
        revoked: statsRevoked
      }
    });
  } catch (error) {
    console.error("获取权限申请记录失败:", error);
    return NextResponse.json(
      { success: true, requests: [], pagination: { page: 1, pageSize: 10, total: 0 }, stats: { total: 0, pending: 0, approved: 0, rejected: 0, cancelled: 0, revoked: 0 } },
      { status: 200 }
    );
  }
}
