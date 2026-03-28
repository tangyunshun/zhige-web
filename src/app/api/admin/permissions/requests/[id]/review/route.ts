import { NextRequest, NextResponse } from "next/server";

// 审核权限申请
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  return NextResponse.json(
    { success: false, error: "权限审核功能尚未实现" },
    { status: 501 },
  );
}
