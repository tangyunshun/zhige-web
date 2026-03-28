import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";

// 取消权限申请API
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    // 相关模型不存在
    return NextResponse.json(
      { success: false, message: "功能暂未实现" },
      { status: 501 },
    );
  } catch (error) {
    console.error("取消权限申请失败:", error);
    return NextResponse.json(
      { success: false, error: "取消权限申请失败" },
      { status: 500 },
    );
  }
}
