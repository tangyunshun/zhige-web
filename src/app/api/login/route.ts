import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db'; // 👈 必须是 @/lib/db，因为你截图里创建的是 db.ts
import bcrypt from 'bcryptjs';
import { SignJWT } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'secret-key-123');

export async function POST(request: Request) {
  try {
    const { account, password, rememberMe } = await request.json();

    // 1. 验证输入
    if (!account || !password) {
      return NextResponse.json({ error: '账号和密码不能为空' }, { status: 400 });
    }

    // 2. 查找用户
    const user = await prisma.user.findUnique({ where: { account } });
    if (!user) {
      return NextResponse.json({ error: '账号不存在' }, { status: 400 });
    }

    // 3. 验证密码
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return NextResponse.json({ error: '密码错误' }, { status: 400 });
    }

    // 4. 生成 JWT
    const token = await new SignJWT({ userId: user.id, role: user.role })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime(rememberMe ? '7d' : '24h')
      .sign(JWT_SECRET);

    // 5. 设置 Cookie
    const response = NextResponse.json({ 
      success: true, 
      user: { username: user.username, credits: user.credits, avatar: user.avatar } 
    });
    
    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 24,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error("Login Error:", error); // 👈 这里会在终端打印具体错误
    return NextResponse.json({ error: '登录服务异常' }, { status: 500 });
  }
}