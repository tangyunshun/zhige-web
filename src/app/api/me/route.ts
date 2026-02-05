// src/app/api/me/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db'; // 确保这里引用的是 @/lib/db
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'secret-key-123');

export async function GET() {
  // 1. 获取 Token
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) {
    // 没登录不是错误，只是返回空用户
    return NextResponse.json({ user: null });
  }

  try {
    // 2. 验证 Token
    const { payload } = await jwtVerify(token, JWT_SECRET);
    
    // 3. 查库获取最新信息 (积分等)
    const user = await prisma.user.findUnique({
      where: { id: Number(payload.userId) },
      select: { 
        id: true, 
        username: true, 
        account: true,
        credits: true, 
        avatar: true,
        job: true
      }
    });

    if (!user) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({ user });

  } catch (error) {
    // Token 过期或无效，也视为未登录
    return NextResponse.json({ user: null });
  }
}