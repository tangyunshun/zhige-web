import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  return NextResponse.json(
    { success: false, error: "自动推荐功能尚未实现" },
    { status: 501 },
  );
}

export async function GET() {
  return NextResponse.json(
    { success: false, error: "自动推荐功能尚未实现" },
    { status: 501 },
  );
}
