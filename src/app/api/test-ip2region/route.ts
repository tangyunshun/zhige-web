import { getLocationFromIP } from '@/lib/ip-utils';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // 从查询参数获取IP地址
  const ip = request.nextUrl.searchParams.get('ip') || '116.228.111.118';
  
  try {
    const location = await getLocationFromIP(ip);
    
    return NextResponse.json({
      ip,
      location,
      success: true
    });
  } catch (error) {
    return NextResponse.json({
      ip,
      error: (error as Error).message,
      success: false
    }, {
      status: 500
    });
  }
}