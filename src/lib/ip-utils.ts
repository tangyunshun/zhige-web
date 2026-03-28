// IP地址和地理位置工具函数
const path = require('path');
const fs = require('fs');

// 检查是否为内网IP或本地回环地址
function isInternalIP(ip: string): boolean {
  console.log('检查IP是否为内网IP:', ip);
  // 直接检查IPv6本地回环地址
  if (ip === '::1') {
    console.log('IP是IPv6本地回环地址');
    return true;
  }
  // 直接检查IPv4本地回环地址
  if (ip === '127.0.0.1') {
    console.log('IP是IPv4本地回环地址');
    return true;
  }
  // 检查其他内网IP
  const internalPatterns = [
    /^192\.168\./, // 192.168网段
    /^10\./, // 10网段
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // 172.16-31网段
  ];
  const isInternal = internalPatterns.some(pattern => pattern.test(ip));
  console.log('IP是否为内网IP:', isInternal);
  return isInternal;
}

// 从请求中获取用户IP地址
export function getClientIP(request: any): string {
  console.log('===== 开始获取客户端IP地址 =====');
  console.log('请求对象类型:', typeof request);
  console.log('请求对象:', request);
  
  // 从X-Forwarded-For头获取IP地址
  const forwardedFor = request.headers?.get('x-forwarded-for');
  console.log('X-Forwarded-For头:', forwardedFor);
  if (forwardedFor) {
    // X-Forwarded-For格式: client, proxy1, proxy2
    const ips = forwardedFor.split(',').map((ip: string) => ip.trim());
    console.log('X-Forwarded-For解析后的IP列表:', ips);
    const validIP = ips.find((ip: string) => ip && ip.toLowerCase() !== 'unknown');
    console.log('X-Forwarded-For中找到的有效IP:', validIP);
    if (validIP) {
      console.log('从X-Forwarded-For获取到IP地址:', validIP);
      return validIP;
    }
  }
  
  // 从X-Real-IP头获取IP地址
  const realIP = request.headers?.get('x-real-ip');
  console.log('X-Real-IP头:', realIP);
  if (realIP && realIP.toLowerCase() !== 'unknown') {
    console.log('从X-Real-IP获取到IP地址:', realIP.trim());
    return realIP.trim();
  }
  
  // 从CF-Connecting-IP头获取IP地址（兼容Cloudflare）
  const cfIP = request.headers?.get('cf-connecting-ip');
  console.log('CF-Connecting-IP头:', cfIP);
  if (cfIP && cfIP.toLowerCase() !== 'unknown') {
    console.log('从CF-Connecting-IP获取到IP地址:', cfIP.trim());
    return cfIP.trim();
  }
  
  // 从request.ip获取IP地址（Next.js 13+ App Router）
  console.log('request.ip:', request.ip);
  if (request.ip && request.ip.toLowerCase() !== 'unknown') {
    console.log('从request.ip获取到IP地址:', request.ip);
    return request.ip;
  }
  
  // 从request.nextUrl获取IP地址（Next.js 13+ App Router）
  console.log('request.nextUrl:', request.nextUrl);
  if (request.nextUrl && request.nextUrl.searchParams) {
    const ipParam = request.nextUrl.searchParams.get('ip');
    console.log('从request.nextUrl.searchParams获取到IP地址:', ipParam);
    if (ipParam) {
      return ipParam;
    }
  }
  
  // 默认返回本地IP
  console.log('没有获取到IP地址，返回默认本地IP: 127.0.0.1');
  console.log('===== 获取客户端IP地址结束 =====');
  return '127.0.0.1';
}

// 清洗地理位置数据
function cleanLocationData(location: string): string {
  // 分割数据
  const parts = location.split('|');
  
  // 过滤掉空值和0
  const filteredParts = parts.filter(part => part && part !== '0' && part !== '中国');
  
  // 合并为字符串
  return filteredParts.join(' ');
}

// 从IP地址获取地理位置
export async function getLocationFromIP(ip: string): Promise<string> {
  try {
    console.log('===== 开始获取地理位置 =====');
    console.log('输入IP地址:', ip);
    console.log('输入IP地址类型:', typeof ip);
    console.log('输入IP地址长度:', ip.length);
    
    // 手动检查IPv6本地回环地址
    if (ip === '::1') {
      console.log('手动检测到IPv6本地回环地址:', ip);
      // 调用外部API获取真实的公网IP
      try {
        console.log('开始获取公网IP...');
        // 使用不同的API获取公网IP
        const publicIPResponse = await fetch('https://api.ipify.org?format=json', {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 5000
        });
        console.log('获取公网IP响应状态:', publicIPResponse.status);
        if (publicIPResponse.ok) {
          const publicIPData = await publicIPResponse.json();
          console.log('获取到公网IP数据:', publicIPData);
          if (publicIPData && publicIPData.ip) {
            ip = publicIPData.ip;
            console.log('更新后的IP地址:', ip);
          } else {
            console.error('获取公网IP失败，返回数据格式错误');
            return '未知地区';
          }
        } else {
          console.error('获取公网IP失败，状态码:', publicIPResponse.status);
          // 尝试获取错误信息
          try {
            const errorText = await publicIPResponse.text();
            console.error('获取公网IP错误信息:', errorText);
          } catch (e) {
            console.error('获取公网IP错误信息失败:', e);
          }
          return '未知地区';
        }
      } catch (publicIPError) {
        console.error('获取公网IP异常:', publicIPError);
        // 不使用模拟数据，直接返回未知地区
        return '未知地区';
      }
    } else {
      // 检查是否为其他内网IP
      const isInternal = isInternalIP(ip);
      console.log('IP是否为内网IP:', isInternal);
      if (isInternal) {
        console.log('检测到内网IP:', ip);
        // 调用外部API获取真实的公网IP
        try {
          console.log('开始获取公网IP...');
          const publicIPResponse = await fetch('https://api.ipify.org?format=json');
          console.log('获取公网IP响应状态:', publicIPResponse.status);
          if (publicIPResponse.ok) {
            const publicIPData = await publicIPResponse.json();
            console.log('获取到公网IP数据:', publicIPData);
            ip = publicIPData.ip;
            console.log('更新后的IP地址:', ip);
          } else {
            console.error('获取公网IP失败，状态码:', publicIPResponse.status);
            // 不使用模拟数据，直接返回未知地区
            return '未知地区';
          }
        } catch (publicIPError) {
          console.error('获取公网IP异常:', publicIPError);
          // 不使用模拟数据，直接返回未知地区
          return '未知地区';
        }
      }
    }
    
    console.log('最终使用的IP地址:', ip);
    
    // 直接使用在线API获取地理位置
    try {
      console.log('开始使用在线API获取地理位置...');
      // 使用 ipinfo.io API（不需要API密钥的免费版本）
      const apiUrl = `https://ipinfo.io/${ip}/json`;
      console.log('API请求URL:', apiUrl);
      
      // 添加超时设置
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      try {
        console.log('开始发送API请求...');
        const response = await fetch(apiUrl, { signal: controller.signal });
        clearTimeout(timeoutId);
        console.log('地理位置API响应状态:', response.status);
        
        if (response.ok) {
          console.log('API响应成功，开始解析数据...');
          const data = await response.json();
          console.log('API返回数据:', data);
          
          // 构建地理位置字符串
          let location = '';
          if (data.region) {
            location += data.region;
            console.log('添加地区:', data.region);
          }
          if (data.city) {
            if (location) location += ' ';
            location += data.city;
            console.log('添加城市:', data.city);
          }
          
          if (location) {
            console.log('最终地理位置:', location);
            return location;
          } else {
            console.error('API返回数据中没有地区和城市信息');
            return '未知地区';
          }
        } else {
          console.error('地理位置API请求失败，状态码:', response.status);
          // 尝试获取响应文本，以便更好地诊断问题
          try {
            const errorText = await response.text();
            console.error('API错误响应:', errorText);
          } catch (e) {
            console.error('获取错误响应失败:', e);
          }
          return '未知地区';
        }
      } catch (fetchError) {
        clearTimeout(timeoutId);
        console.error('地理位置API请求异常:', fetchError);
        return '未知地区';
      }
    } catch (apiError) {
      console.error('地理位置API请求异常:', apiError);
      return '未知地区';
    }
  } catch (error) {
    console.error('获取地理位置总异常:', error);
    return '未知地区';
  } finally {
    console.log('===== 获取地理位置结束 =====');
  }
}



// 从Request对象获取地理位置
export async function getLocationFromRequest(request: any): Promise<string> {
  try {
    console.log('===== 开始从Request对象获取地理位置 =====');
    const ip = getClientIP(request);
    console.log('从Request对象获取到的IP地址:', ip);
    const location = await getLocationFromIP(ip);
    console.log('从Request对象获取到的地理位置:', location);
    console.log('===== 从Request对象获取地理位置结束 =====');
    return location;
  } catch (error) {
    console.error('从Request对象获取地理位置异常:', error);
    return '未知地区';
  }
}