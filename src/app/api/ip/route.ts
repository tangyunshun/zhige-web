import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  // 获取真实 IP 地址
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");

  let ip = "";

  if (forwarded) {
    // x-forwarded-for 可能包含多个 IP，取第一个
    ip = forwarded.split(",")[0].trim();
  } else if (realIp) {
    ip = realIp;
  } else {
    // 直接连接的 IP（从 socket 获取）
    const socket = (request as any).socket;
    if (socket && socket.remoteAddress) {
      ip = socket.remoteAddress;
    }
  }

  // 如果是本地测试，使用示例 IP
  if (!ip || ip === "::1" || ip === "127.0.0.1") {
    ip = "116.228.111.118"; // 上海联通测试 IP
  }

  return NextResponse.json({
    success: true,
    ip,
  });
}
