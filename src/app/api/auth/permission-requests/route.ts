import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";
import { permissionModules } from "@/config/permission-modules";

export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    const requests = await db.permissionRequest.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const formattedRequests = requests.map((req) => {
      const permissionInfo = permissionModules
        .flatMap((m) =>
          m.permissions.map((p) => ({ ...p, moduleName: m.name })),
        )
        .find((p) => p.id === req.permissionId);

      return {
        id: req.id,
        permissionId: req.permissionId,
        permissionName: permissionInfo?.name || req.permissionId,
        moduleName: permissionInfo?.moduleName || "未知模块",
        status: req.status as
          | "pending"
          | "approved"
          | "rejected"
          | "cancelled"
          | "expired"
          | "revoked",
        reason: req.reason || "",
        duration: req.duration || "1_month",
        durationLabel: getDurationLabel(req.duration || "1_month"),
        createdAt: req.createdAt.toISOString(),
        reviewedAt: req.reviewedAt?.toISOString(),
        reviewedBy: req.reviewedBy,
        reviewNote: req.reviewNote || undefined,
        expiresAt: undefined,
      };
    });

    return NextResponse.json({
      success: true,
      data: formattedRequests,
    });
  } catch (error) {
    console.error("获取权限申请列表失败:", error);
    return NextResponse.json(
      { success: false, error: "获取权限申请列表失败" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    const body: { permissionId?: string; reason?: string; duration?: string } =
      await request.json();
    const { permissionId, reason, duration } = body;

    if (!permissionId) {
      return NextResponse.json(
        { success: false, error: "权限ID不能为空" },
        { status: 400 },
      );
    }

    const existingRequest = await db.permissionRequest.findFirst({
      where: {
        userId: user.id,
        permissionId,
        status: "pending",
      },
    });

    if (existingRequest) {
      return NextResponse.json(
        { success: false, error: "该权限已有待审核的申请" },
        { status: 400 },
      );
    }

    const newRequest = await db.permissionRequest.create({
      data: {
        userId: user.id,
        permissionId,
        reason: reason || "",
        duration: duration || "1_month",
        status: "pending",
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: newRequest.id,
        permissionId: newRequest.permissionId,
        status: newRequest.status,
      },
    });
  } catch (error) {
    console.error("提交权限申请失败:", error);
    return NextResponse.json(
      { success: false, error: "提交权限申请失败" },
      { status: 500 },
    );
  }
}

function getDurationLabel(duration: string): string {
  const labels: Record<string, string> = {
    "1_week": "1周",
    "1_month": "1个月",
    "3_months": "3个月",
    "6_months": "6个月",
    "1_year": "1年",
    permanent: "永久",
  };
  return labels[duration] || duration;
}
