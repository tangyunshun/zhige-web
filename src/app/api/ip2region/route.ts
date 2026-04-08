import { NextRequest, NextResponse } from "next/server";
import {
  Searcher,
  newWithBuffer,
  IPv4,
} from "@/lib/ip2region/ip2region-3.14.0/binding/javascript/index.js";
import { readFileSync } from "fs";
import { join } from "path";

// 缓存 searcher 实例
let searcherInstance: Searcher | null = null;

// 初始化 searcher
function initSearcher(): Searcher | null {
  if (searcherInstance) {
    return searcherInstance;
  }

  try {
    // 读取 xdb 文件
    const xdbPath = join(
      process.cwd(),
      "src",
      "lib",
      "ip2region",
      "ip2region.xdb",
    );
    const xdbBuffer = readFileSync(xdbPath);
    const xdbContent = Buffer.from(xdbBuffer);

    // 创建 searcher 实例（需要传入 version）
    searcherInstance = newWithBuffer(IPv4, xdbContent);
    return searcherInstance;
  } catch (error) {
    console.error("Failed to initialize ip2region searcher:", error);
    return null;
  }
}

// 解析地区信息
function parseLocation(region: string): {
  country?: string;
  region?: string;
  city?: string;
} {
  if (!region || region === "0") {
    return {};
  }

  // ip2region 格式：国家|区域|省份|城市|ISP
  // 例如：中国|0|北京市|北京市|联通
  const parts = region.split("|");

  const result: { country?: string; region?: string; city?: string } = {};

  if (parts[0] && parts[0] !== "0") {
    result.country = parts[0];
  }

  if (parts[2] && parts[2] !== "0") {
    result.region = parts[2]; // 省份
  }

  if (parts[3] && parts[3] !== "0") {
    result.city = parts[3]; // 城市
  }

  return result;
}

// 格式化地区字符串
function formatLocation(location: {
  country?: string;
  region?: string;
  city?: string;
}): string {
  const parts: string[] = [];

  if (location.country && location.country !== "0") {
    parts.push(location.country);
  }

  if (location.region && location.region !== "0") {
    parts.push(location.region);
  }

  if (location.city && location.city !== "0") {
    parts.push(location.city);
  }

  return parts.join(" ") || "未知地区";
}

export async function GET(request: NextRequest) {
  const ip = request.nextUrl.searchParams.get("ip");

  if (!ip) {
    return NextResponse.json(
      {
        success: false,
        message: "缺少 IP 地址参数",
      },
      { status: 400 },
    );
  }

  const searcher = initSearcher();
  if (!searcher) {
    return NextResponse.json(
      {
        success: false,
        message: "IP 地理位置服务初始化失败",
      },
      { status: 500 },
    );
  }

  try {
    // 搜索 IP 地理位置
    const region = searcher.search(ip);

    const location = parseLocation(region);
    const locationStr = formatLocation(location);

    return NextResponse.json({
      success: true,
      ip,
      region,
      location: {
        ...location,
        full: locationStr,
      },
    });
  } catch (error) {
    console.error("IP 搜索失败:", error);
    return NextResponse.json(
      {
        success: false,
        message: "IP 地理位置查询失败",
        error: (error as Error).message,
      },
      { status: 500 },
    );
  }
}
