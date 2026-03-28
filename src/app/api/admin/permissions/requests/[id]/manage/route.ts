import { NextRequest, NextResponse } from "next/server";

// 取消用户权限
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return NextResponse.json(
    { success: false, error: "权限管理功能尚未实现" },
    { status: 501 },
  );
}

// 获取用户的临时权限信息
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return NextResponse.json(
    { success: false, error: "权限信息获取功能尚未实现" },
    { status: 501 },
  );
}
