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
// ip2region 格式：国家|区域|省份|城市|ISP
// 例如：中国|0|北京市|北京市|电信 或 中国|北京|北京市|电信|CN
function parseLocation(region: string): {
  country?: string;
  region?: string;
  city?: string;
} {
  if (!region || region === "0") {
    return {};
  }

  const parts = region.split("|");

  const result: { country?: string; region?: string; city?: string } = {};

  // 国家
  if (parts[0] && parts[0] !== "0") {
    result.country = parts[0];
  }

  // 省份/直辖市（第二个字段）
  if (parts[1] && parts[1] !== "0") {
    result.region = parts[1];
  }

  // 城市（第三个字段，如果是直辖市则可能和省份相同）
  if (parts[2] && parts[2] !== "0" && parts[2] !== result.region) {
    result.city = parts[2];
  } else if (parts[1] && parts[1] !== "0") {
    // 如果没有独立的城市字段，使用省份作为城市
    result.city = parts[1];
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

  // 判断是否为直辖市（北京、上海、天津、重庆）
  const isDirectMunicipality =
    location.region === "北京" ||
    location.region === "上海" ||
    location.region === "天津" ||
    location.region === "重庆";

  if (isDirectMunicipality) {
    // 直辖市只显示城市名
    if (location.city && location.city !== "0") {
      return location.city;
    }
    if (location.region && location.region !== "0") {
      return location.region;
    }
  } else {
    // 普通省份：显示"省份 + 城市"
    if (location.region && location.region !== "0") {
      parts.push(location.region);
    }
    if (
      location.city &&
      location.city !== "0" &&
      location.city !== location.region
    ) {
      parts.push(location.city);
    }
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
    // 搜索 IP 地理位置（search 是 async 函数）
    const region = await searcher.search(ip);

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
