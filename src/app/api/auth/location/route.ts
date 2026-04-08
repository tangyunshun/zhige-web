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
      console.log("检测到本地回环地址或内网 IP:", ip);

      // 生产环境：尝试获取真实的公网 IP
      if (process.env.NODE_ENV === "production") {
        console.log("生产环境，尝试获取真实公网 IP...");
        try {
          const publicIPResponse = await fetch(
            "https://api.ipify.org?format=json",
          );
          if (publicIPResponse.ok) {
            const publicIPData = await publicIPResponse.json();
            if (publicIPData && publicIPData.ip) {
              finalIP = publicIPData.ip;
              console.log("获取到公网 IP:", finalIP);
            } else {
              console.log("未能获取到公网 IP，将使用本地 IP");
            }
          } else {
            console.error("获取公网 IP 失败，状态码:", publicIPResponse.status);
          }
        } catch (error) {
          console.error("获取公网 IP 异常:", error);
        }
      } else {
        // 开发/测试环境：使用测试 IP 模拟不同地区
        console.log("开发/测试环境，使用测试 IP 模拟地区");
        // 可以从环境变量配置测试 IP，默认使用北京 IP
        finalIP = process.env.TEST_IP_ADDRESS || "219.141.136.11"; // 北京电信
        console.log("使用测试 IP:", finalIP);
      }
    }

    console.log("用于获取地理位置的 IP 地址:", finalIP);

    // 使用本地的 ip2region API 获取地理位置（返回中文）
    let location = "未知地区";
    try {
      console.log("开始使用 ip2region API 获取地理位置...");

      // 检查是否为 IPv6 地址
      const isIPv6 = finalIP.includes(":");

      if (isIPv6) {
        // IPv6 地址使用 ipapi.co API（返回中文）
        console.log("检测到 IPv6 地址，使用 ipapi.co API");
        try {
          const ipapiResponse = await fetch(
            `https://ipapi.co/${finalIP}/json/`,
          );
          if (ipapiResponse.ok) {
            const ipapiData = await ipapiResponse.json();
            console.log("ipapi.co 返回数据:", ipapiData);

            // 构建地区信息
            const regionParts = [];
            if (ipapiData.country_name)
              regionParts.push(ipapiData.country_name);
            if (ipapiData.region) regionParts.push(ipapiData.region);
            if (ipapiData.city) regionParts.push(ipapiData.city);

            if (regionParts.length > 0) {
              location = regionParts.join(" ");
              console.log("获取到的地理位置:", location);
            }
          }
        } catch (ipapiError) {
          console.error("ipapi.co API 请求失败:", ipapiError);
        }
      } else {
        // IPv4 地址使用本地的 ip2region API
        const apiUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001"}/api/ip2region?ip=${encodeURIComponent(finalIP)}`;
        console.log("API 请求 URL:", apiUrl);
        const response = await fetch(apiUrl);
        console.log("地理位置 API 响应状态:", response.status);
        if (response.ok) {
          const data = await response.json();
          console.log("API 返回数据:", data);
          if (data.success && data.location) {
            // 使用完整的地区信息
            location = data.location.full || location;
            console.log("获取到的地理位置:", location);
          }
        } else {
          console.error("地理位置 API 请求失败，状态码:", response.status);
          // 尝试获取错误信息
          try {
            const errorText = await response.text();
            console.error("地理位置 API 错误信息:", errorText);
          } catch (e) {
            console.error("获取地理位置 API 错误信息失败:", e);
          }
        }
      }
    } catch (apiError) {
      console.error("地理位置 API 请求异常:", apiError);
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
