import { NextResponse } from 'next/server';
// 注意：如果你之前的文件用的是 @/lib/prisma，请保持不变；
// 如果是按我上一条回答创建的 @/lib/db，请用 @/lib/db。
// 这里默认使用我刚才建议的 @/lib/db，如报错请改回 @/lib/prisma
import { prisma } from '@/lib/db'; 
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    // 1. 接收前端 V30.0 传来的数据
    // 前端传的是 { username, account, password, ... }
    const { username, account, password } = await request.json();

    // 2. 验证输入
    if (!account || !password) {
      return NextResponse.json(
        { error: '账号(手机/邮箱)和密码不能为空' },
        { status: 400 }
      );
    }

    // 验证密码强度
    if (password.length < 6) {
      return NextResponse.json(
        { error: '密码长度至少为 6 位' },
        { status: 400 }
      );
    }

    // 3. 检查账号是否已存在 (Unique Constraint)
    // 对应 schema.prisma 中的 account @unique
    const existingUser = await prisma.user.findUnique({
      where: { account } 
    });

    if (existingUser) {
      return NextResponse.json(
        { error: '该账号已被注册' },
        { status: 400 }
      );
    }

    // 4. 密码加密
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. 创建用户
    // 这里我们直接初始化 credits 和 role，不需要再去查 Role 表，效率更高
    const user = await prisma.user.create({
      data: {
        username: username || `用户${account.slice(-4)}`, // 如果没填用户名，自动生成一个
        account: account,       // 统一存储手机或邮箱
        password: hashedPassword, // 注意 schema 里是 password 不是 password_hash
        credits: 0,             // 初始积分为 0，等待完善资料领取
        role: 'user',           // 默认角色
        job: null,
        avatar: null
      },
    });

    // 6. 返回成功 (剔除敏感信息)
    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json(
      {
        success: true,
        message: '注册成功',
        user: userWithoutPassword
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('注册接口异常:', error);
    return NextResponse.json(
      { error: '注册服务暂时不可用，请稍后重试' },
      { status: 500 }
    );
  }
}