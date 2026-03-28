import { NextRequest, NextResponse } from "next/server";

// 获取权限审计日志
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { success: false, error: "权限审计日志功能尚未实现" },
    { status: 501 },
  );
}

// 获取审计统计信息
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { success: false, error: "权限审计统计功能尚未实现" },
    { status: 501 },
  );
}
