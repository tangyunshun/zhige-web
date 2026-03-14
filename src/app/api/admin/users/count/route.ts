import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const userCount = await db.user.count();
    const activeUserCount = await db.user.count({ where: { status: 'active' } });
    
    return NextResponse.json({
      total: userCount,
      active: activeUserCount
    });
  } catch (error) {
    console.error('获取用户数量失败:', error);
    return NextResponse.json({ error: '获取用户数量失败' }, { status: 500 });
  }
}
