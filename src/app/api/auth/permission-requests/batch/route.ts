import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    const body: { 
      requests?: Array<{ permissionId?: string; reason?: string; duration?: string }> 
    } = await request.json();
    const { requests } = body;

    if (!requests || !Array.isArray(requests) || requests.length === 0) {
      return NextResponse.json(
        { success: false, error: "请提供要申请的权限列表" },
        { status: 400 },
      );
    }

    const results = [];

    for (const req of requests) {
      const { permissionId, reason, duration } = req;

      if (!permissionId) {
        results.push({
          permissionId: permissionId || "unknown",
          success: false,
          error: "权限ID不能为空",
        });
        continue;
      }

      try {
        const existingRequest = await db.permissionRequest.findFirst({
          where: {
            userId: user.id,
            permissionId,
            status: "pending",
          },
        });

        if (existingRequest) {
          results.push({
            permissionId,
            success: false,
            error: "该权限已有待审核的申请",
          });
          continue;
        }

        await db.permissionRequest.create({
          data: {
            userId: user.id,
            permissionId,
            reason: reason || "",
            duration: duration || "1_month",
            status: "pending",
          },
        });

        results.push({
          permissionId,
          success: true,
        });
      } catch (err) {
        results.push({
          permissionId,
          success: false,
          error: "申请失败",
        });
      }
    }

    const successCount = results.filter((r) => r.success).length;

    return NextResponse.json({
      success: successCount > 0,
      results,
      message: `成功提交 ${successCount}/${requests.length} 个权限申请`,
    });
  } catch (error) {
    console.error("批量提交权限申请失败:", error);
    return NextResponse.json(
      { success: false, error: "批量提交权限申请失败" },
      { status: 500 },
    );
  }
}
