import { NextResponse } from 'next/server';
// ⚠️ 同样注意：请确保你引入的是我们刚才创建的 @/lib/db
// 如果你没有创建 src/lib/db.ts，请改回 @/lib/prisma
import { prisma } from '@/lib/db'; 
import bcrypt from 'bcryptjs';
import { SignJWT } from 'jose'; // 引入 JWT 签名库

// JWT 密钥，生产环境请在 .env 中配置 JWT_SECRET=xxxx
const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'your-secret-key-123');

export async function POST(request: Request) {
  try {
    // 1. 接收前端 V30.0 传来的参数
    // account: 手机号或邮箱
    // rememberMe: 是否记住我 (决定 Token 过期时间)
    const { account, password, rememberMe } = await request.json();

    // 2. 验证输入
    if (!account || !password) {
      return NextResponse.json(
        { error: '账号和密码不能为空' },
        { status: 400 }
      );
    }

    // 3. 查找用户 (使用 account 字段查询，而不是 email)
    const user = await prisma.user.findUnique({
      where: { account }
    });

    if (!user) {
      return NextResponse.json(
        { error: '账号不存在' },
        { status: 400 }
      );
    }

    // 4. 验证密码
    // 注意：这里对比的是 schema 中定义的 user.password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: '密码错误' },
        { status: 400 }
      );
    }

    // 5. 生成 JWT Token (核心安全升级)
    // 根据 rememberMe 决定过期时间：7天 或 24小时
    const expirationTime = rememberMe ? '7d' : '24h';
    
    const token = await new SignJWT({ 
      userId: user.id, 
      role: user.role,
      username: user.username 
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime(expirationTime)
      .sign(JWT_SECRET);

    // 6. 准备响应数据 (不包含密码)
    const response = NextResponse.json({ 
      success: true, 
      message: '登录成功',
      user: { 
        id: user.id, 
        username: user.username, 
        account: user.account,
        credits: user.credits, // 返回积分，方便前端展示
        avatar: user.avatar,
        job: user.job
      } 
    });
    
    // 7. 将 Token 写入 HttpOnly Cookie
    // 这样前端 JS 无法读取，防止 XSS 攻击窃取 Token
    const maxAge = rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 24; // 秒
    
    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // 生产环境必须 HTTPS
      sameSite: 'strict',
      maxAge: maxAge,
      path: '/',
    });

    return response;

  } catch (error) {
    console.error('登录接口异常:', error);
    return NextResponse.json(
      { error: '登录服务暂时不可用' },
      { status: 500 }
    );
  }
}