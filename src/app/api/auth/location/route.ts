import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    console.log("===== 开始处理location API请求 =====");

    // 手动获取IP地址
    let ip = "";

    // 从X-Forwarded-For头获取IP地址
    const forwardedFor = request.headers.get("x-forwarded-for");
    console.log("X-Forwarded-For头:", forwardedFor);
    if (forwardedFor) {
      const ips = forwardedFor.split(",").map((ip: string) => ip.trim());
      const validIP = ips.find(
        (ip: string) => ip && ip.toLowerCase() !== "unknown",
      );
      if (validIP) {
        ip = validIP;
        console.log("从X-Forwarded-For获取到IP地址:", ip);
      }
    }

    // 从X-Real-IP头获取IP地址
    if (!ip) {
      const realIP = request.headers.get("x-real-ip");
      console.log("X-Real-IP头:", realIP);
      if (realIP && realIP.toLowerCase() !== "unknown") {
        ip = realIP.trim();
        console.log("从X-Real-IP获取到IP地址:", ip);
      }
    }

    // 从CF-Connecting-IP头获取IP地址（兼容Cloudflare）
    if (!ip) {
      const cfIP = request.headers.get("cf-connecting-ip");
      console.log("CF-Connecting-IP头:", cfIP);
      if (cfIP && cfIP.toLowerCase() !== "unknown") {
        ip = cfIP.trim();
        console.log("从CF-Connecting-IP获取到IP地址:", ip);
      }
    }

    // 从request.ip获取IP地址
    const reqWithIP = request as NextRequest & { ip?: string };
    if (!ip && reqWithIP.ip) {
      ip = reqWithIP.ip;
      console.log("从request.ip获取到IP地址:", ip);
    }

    // 默认使用本地IP
    if (!ip) {
      ip = "127.0.0.1";
      console.log("没有获取到IP地址，使用默认本地IP:", ip);
    }

    console.log("最终使用的IP地址:", ip);

    // 检查是否为本地回环地址或内网IP
    let finalIP = ip;
    const isLocalOrInternal =
      ip === "::1" ||
      ip === "127.0.0.1" ||
      ip.startsWith("192.168.") ||
      ip.startsWith("10.") ||
      ip.startsWith("172.16.") ||
      ip.startsWith("172.17.") ||
      ip.startsWith("172.18.") ||
      ip.startsWith("172.19.") ||
      ip.startsWith("172.20.") ||
      ip.startsWith("172.21.") ||
      ip.startsWith("172.22.") ||
      ip.startsWith("172.23.") ||
      ip.startsWith("172.24.") ||
      ip.startsWith("172.25.") ||
      ip.startsWith("172.26.") ||
      ip.startsWith("172.27.") ||
      ip.startsWith("172.28.") ||
      ip.startsWith("172.29.") ||
      ip.startsWith("172.30.") ||
      ip.startsWith("172.31.");

    if (isLocalOrInternal) {
      console.log("检测到本地回环地址或内网IP:", ip);
      // 在生产环境中，这里会获取真实的公网IP
      // 但在开发环境中，我们使用一个已知的公网IP进行测试
      if (process.env.NODE_ENV === "production") {
        console.log("生产环境，尝试获取真实公网IP...");
        try {
          const publicIPResponse = await fetch(
            "https://api.ipify.org?format=json",
          );
          if (publicIPResponse.ok) {
            const publicIPData = await publicIPResponse.json();
            if (publicIPData && publicIPData.ip) {
              finalIP = publicIPData.ip;
              console.log("获取到公网IP:", finalIP);
            }
          }
        } catch (error) {
          console.error("获取公网IP失败:", error);
        }
      } else {
        console.log("开发环境，使用测试公网IP: 219.141.136.11");
        finalIP = "219.141.136.11"; // 北京电信IP
      }
    }

    console.log("用于获取地理位置的IP地址:", finalIP);

    // 直接使用在线API获取地理位置
    let location = "未知地区";
    try {
      console.log("开始使用在线API获取地理位置...");
      const apiUrl = `https://ipinfo.io/${finalIP}/json`;
      console.log("API请求URL:", apiUrl);
      const response = await fetch(apiUrl);
      console.log("地理位置API响应状态:", response.status);
      if (response.ok) {
        const data = await response.json();
        console.log("API返回数据:", data);
        if (data.region || data.city) {
          location = "";
          if (data.region) {
            location += data.region;
          }
          if (data.city) {
            if (location) location += " ";
            location += data.city;
          }
          console.log("获取到的地理位置:", location);
        }
      } else {
        console.error("地理位置API请求失败，状态码:", response.status);
        // 尝试获取错误信息
        try {
          const errorText = await response.text();
          console.error("地理位置API错误信息:", errorText);
        } catch (e) {
          console.error("获取地理位置API错误信息失败:", e);
        }
      }
    } catch (apiError) {
      console.error("地理位置API请求异常:", apiError);
    }

    console.log("最终地理位置:", location);

    return new NextResponse(
      JSON.stringify({
        success: true,
        location: location,
        ip: ip,
      }),
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
      },
    );
  } catch (error) {
    console.error("获取地理位置失败:", error);
    return new NextResponse(
      JSON.stringify({
        success: false,
        message: "获取地理位置失败",
        error: (error as Error).message,
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
      },
    );
  }
}
