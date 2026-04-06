// IP 工具函数

/**
 * 验证 IP 地址格式
 */
export function isValidIP(ip: string): boolean {
  const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  const ipv6Pattern = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;

  if (ipv4Pattern.test(ip)) {
    const parts = ip.split(".");
    return parts.every((part) => {
      const num = parseInt(part, 10);
      return num >= 0 && num <= 255;
    });
  }

  return ipv6Pattern.test(ip);
}

/**
 * 获取客户端 IP 地址
 */
export async function getClientIP(): Promise<string | null> {
  try {
    const response = await fetch("/api/ip");
    if (!response.ok) {
      return null;
    }
    const data = await response.json();
    return data.ip;
  } catch (error) {
    console.error("Failed to get client IP:", error);
    return null;
  }
}

/**
 * IP 地址转数字
 */
export function ipToNumber(ip: string): number {
  return (
    ip
      .split(".")
      .reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0
  );
}

/**
 * 获取 IP 的地理位置
 */
export async function getLocationFromIP(
  ip: string,
): Promise<{ country?: string; region?: string; city?: string } | null> {
  try {
    const response = await fetch(`/api/ip2region?ip=${ip}`);
    if (!response.ok) {
      return null;
    }
    const data = await response.json();
    return data.location;
  } catch (error) {
    console.error("Failed to get location from IP:", error);
    return null;
  }
}
