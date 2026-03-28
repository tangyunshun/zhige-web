import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  return NextResponse.json(
    { success: false, error: "批量审核权限申请功能尚未实现" },
    { status: 501 },
  );
}
