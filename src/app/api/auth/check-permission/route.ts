import { NextRequest, NextResponse } from "next/server";
import { getAuthUser, checkUserPermission } from "@/lib/auth-utils";

export async function POST(request: NextRequest) {
  try {
    const { permissionId } = await request.json();
    
    if (!permissionId) {
      return NextResponse.json(
        { success: false, error: "缺少权限ID" },
        { status: 400 }
      );
    }

    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 }
      );
    }

    const hasPermission = await checkUserPermission(permissionId);

    return NextResponse.json({
      success: true,
      hasPermission,
      status: hasPermission ? "granted" : "denied",
    });
  } catch (error) {
    console.error("检查权限失败:", error);
    return NextResponse.json(
      { success: false, error: "检查权限失败" },
      { status: 500 }
    );
  }
}
