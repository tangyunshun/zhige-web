import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'secret-key-123');

export async function POST(request: Request) {
  const token = (await cookies()).get('token')?.value;
  if (!token) return NextResponse.json({ error: '未登录' }, { status: 401 });

  try {
    // 1. 验证 Token
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const userId = Number(payload.userId);
    const { job } = await request.json();

    // 2. 更新并加分
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        job: job,
        credits: { increment: 100 } // 原子操作加分
      }
    });

    return NextResponse.json({ success: true, credits: updatedUser.credits });
  } catch (error) {
    return NextResponse.json({ error: '操作失败' }, { status: 500 });
  }
}