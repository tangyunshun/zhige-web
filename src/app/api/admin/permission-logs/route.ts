import { NextRequest, NextResponse } from "next/server";

// 获取权限日志
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { success: false, error: "权限日志功能尚未实现" },
    { status: 501 },
  );
}
