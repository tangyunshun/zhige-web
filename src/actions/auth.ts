"use server";

import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers"; // 引入 cookies
import { prisma } from "@/lib/prisma";

// 定义返回类型
interface AuthResult {
  success: boolean;
  message: string;
  user?: {
    id: string;
    username: string;
    role: 'user' | 'creator' | 'admin';
    token: string;
  };
}

// 1. 注册功能
export async function registerAction(formData: FormData): Promise<AuthResult> {
  const username = formData.get("username") as string;
  const account = formData.get("account") as string;
  const password = formData.get("password") as string;
  const smsCode = formData.get("smsCode") as string;
  const loginMode = formData.get("loginMode") as 'password' | 'sms';
  
  // 去除用户名中的空格
  const trimmedUsername = username.trim();
  // 去除账号中的空格
  const trimmedAccount = account ? account.trim() : null;

  if (!username) {
    return { success: false, message: "用户名不能为空" };
  }

  if (!account) {
    return { success: false, message: "手机号或邮箱不能为空" };
  }

  // 用户名格式验证
  if (trimmedUsername.length < 3 || trimmedUsername.length > 20) {
    return { success: false, message: "用户名长度应在3-20个字符之间" };
  }

  // 验证登录方式
  if (loginMode === 'sms') {
    if (!smsCode) {
      return { success: false, message: "请输入验证码" };
    }
    if (smsCode.length !== 6) {
      return { success: false, message: "验证码格式错误" };
    }
    // 模拟验证码验证
    if (smsCode !== '123456') {
      return { success: false, message: "验证码错误" };
    }
  } else {
    if (!password) {
      return { success: false, message: "密码不能为空" };
    }
    if (password.length < 6) {
      return { success: false, message: "密码长度不能少于6位" };
    }
  }

  try {
    console.log('=== 注册尝试开始 ===');
    console.log('注册尝试 - 用户名:', trimmedUsername);
    console.log('注册尝试 - 账号:', trimmedAccount);
    console.log('注册尝试 - 登录方式:', loginMode);
    
    // 检查用户名是否已存在
    const existingUser = await db.user.findUnique({
      where: { username: trimmedUsername },
    });
    console.log('注册查询 - 用户是否存在:', !!existingUser);

    if (existingUser) {
      console.log('=== 注册失败 - 用户名已存在 ===');
      return { success: false, message: "用户名已存在" };
    }

    // 准备用户数据
    const userData: any = {
      username: trimmedUsername,
    };

    // 如果是密码登录，加密密码
    if (loginMode === 'password') {
      const hashedPassword = await bcrypt.hash(password, 10);
      console.log('注册过程 - 密码加密完成');
      userData.password = hashedPassword;
    } else {
      // 验证码登录，设置默认密码
      const hashedPassword = await bcrypt.hash('123456', 10);
      userData.password = hashedPassword;
    }

    // 创建用户
    const newUser = await db.user.create({
      data: userData,
    });
    console.log('注册成功 - 新用户ID:', newUser.id);

    // 创建用户资料
    const profileData: any = {
      userId: newUser.id,
    };

    // 根据账号类型设置手机号或邮箱
    if (/^\d{11}$/.test(trimmedAccount)) {
      profileData.phone = trimmedAccount;
    } else if (trimmedAccount.includes('@')) {
      profileData.email = trimmedAccount;
    }

    // 所有用户都按照普通用户的等级规则升级
    profileData.level = 1; // 默认等级
    profileData.experience = 0;

    await db.userProfile.create({
      data: profileData,
    });
    console.log('注册成功 - 用户资料创建完成');

    console.log('=== 注册尝试成功 ===');
    return { success: true, message: "注册成功，请去登录" };

  } catch (error) {
    console.error("注册失败:", error);
    
    // 更详细的错误处理
    if (error instanceof Error) {
      console.error('注册失败 - 错误详情:', error.message);
      console.error('注册失败 - 错误堆栈:', error.stack);
      
      // 检查是否是数据库连接错误
      if (error.message.includes('connection') || error.message.includes('connect')) {
        return { success: false, message: "数据库连接失败，请稍后再试" };
      }
      // 检查是否是唯一约束错误
      if (error.message.includes('unique') || error.message.includes('duplicate')) {
        return { success: false, message: "用户名已存在" };
      }
      // 检查是否是必填字段错误
      if (error.message.includes('required') || error.message.includes('missing')) {
        return { success: false, message: "数据不完整，请检查输入" };
      }
    }
    
    return { success: false, message: "系统繁忙，请稍后再试" };
  }
}

// 2. 登录功能 (🔴 这里要改)
export async function loginAction(formData: FormData): Promise<AuthResult> {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;
  const smsCode = formData.get("smsCode") as string;
  const loginMode = formData.get("loginMode") as 'password' | 'sms';

  if (!username) {
    return { success: false, message: "请输入账号" };
  }

  // 验证登录方式
  if (loginMode === 'sms') {
    if (!smsCode) {
      return { success: false, message: "请输入验证码" };
    }
    if (smsCode.length !== 6) {
      return { success: false, message: "验证码格式错误" };
    }
  } else {
    if (!password) {
      return { success: false, message: "请输入密码" };
    }
  }

  try {
    console.log('=== 登录尝试开始 ===');
    console.log('登录尝试 - 原始输入:', username);
    console.log('登录尝试 - 输入长度:', username.length);
    console.log('登录尝试 - 输入类型:', typeof username);
    
    // 尝试使用 trim() 去除空格
    const trimmedInput = username.trim();
    console.log('登录尝试 - 去除空格后输入:', trimmedInput);
    console.log('登录尝试 - 去除空格后长度:', trimmedInput.length);
    
    // 先查询所有用户，看看数据库中有什么
    const allUsers = await db.user.findMany();
    console.log('登录查询 - 数据库中所有用户:', allUsers.map(u => ({ username: u.username, email: u.email })));
    
    // 逻辑判断：支持用户名、手机号、邮箱三种登录方式
    let user;
    if (trimmedInput.includes('@')) {
      console.log('登录尝试 - 通过邮箱查询');
      // 邮箱在 UserProfile 表中，需要通过 findFirst 查询
      const profile = await db.userProfile.findFirst({
        where: { email: trimmedInput },
        include: { user: true }
      });
      user = profile?.user;
    } else if (/^\d{11}$/.test(trimmedInput)) {
      console.log('登录尝试 - 通过手机号查询');
      // 手机号在 UserProfile 表中，需要通过 findFirst 查询
      const profile = await db.userProfile.findFirst({
        where: { phone: trimmedInput },
        include: { user: true }
      });
      user = profile?.user;
    } else {
      console.log('登录尝试 - 通过用户名查询');
      user = await db.user.findUnique({
        where: { username: trimmedInput },
      });
    }

    console.log('登录查询结果 - 用户存在:', !!user);
    if (user) {
      console.log('登录查询结果 - 用户信息:', { username: user.username, email: user.email, id: user.id });
    }

    if (!user) {
      console.log('=== 登录失败 - 用户不存在 ===');
      return { success: false, message: "用户不存在" };
    }

    // 验证码登录验证
    if (loginMode === 'sms') {
      console.log('登录尝试 - 验证码登录');
      // 模拟验证码验证，实际项目中应该从缓存或数据库中获取
      if (smsCode !== '123456') {
        console.log('=== 登录失败 - 验证码错误 ===');
        return { success: false, message: "验证码错误" };
      }
    } else {
      // 密码登录验证
      console.log('登录尝试 - 密码登录');
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        console.log('=== 登录失败 - 密码错误 ===');
        return { success: false, message: "密码错误" };
      }
    }
    
    console.log('=== 登录尝试成功 ===');

    // 获取用户的个人资料
    let userWithProfile = await prisma.user.findUnique({
      where: { id: user.id },
      include: { profile: true }
    });

    console.log('登录查询 - 用户完整信息:', userWithProfile);

    // 所有用户都按照普通用户的等级规则升级，不再强制设置最高等级

    // 🔥 修复点 1：必须 await cookies()
    const cookieStore = await cookies();
    cookieStore.set("zhige_token", user.id, { httpOnly: true, maxAge: 60 * 60 * 24, path: "/" });

    return { 
      success: true, 
      message: "登录成功", 
      user: {
        id: user.id,
        username: user.username,
        role: user.role as 'user' | 'creator' | 'admin',
        token: user.id,
        avatar: userWithProfile?.profile?.avatar,
        nickname: userWithProfile?.profile?.nickname,
        level: userWithProfile?.profile?.level
      }
    };

  } catch (error) {
    console.error("登录失败:", error);
    return { success: false, message: "登录服务异常" };
  }
}

// 3. 退出登录 (🔴 这里也要改)
export async function logoutAction() {
  // 🔥 修复点 2：必须 await cookies()
  const cookieStore = await cookies();
  cookieStore.delete("zhige_token");
  
  return { success: true };
}