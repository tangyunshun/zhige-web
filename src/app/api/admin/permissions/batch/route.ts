import { NextRequest, NextResponse } from "next/server";

// 批量权限操作
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { success: false, error: "批量权限操作功能尚未实现" },
    { status: 501 },
  );
}

// 获取批量操作历史
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { success: false, error: "批量操作历史功能尚未实现" },
    { status: 501 },
  );
}