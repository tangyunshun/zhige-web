"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { parseUserIdFromCookie } from "@/lib/auth-utils";
import { recordLogin } from "./security";

interface AuthResult {
  success: boolean;
  message: string;
  user?: any;
}

// 辅助函数：获取用户角色
async function getUserRole(userId: string): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  return user?.role || "user";
}

// 默认头像列表
const DEFAULT_AVATARS = [
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Alexander&backgroundColor=b6e3f4",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Felix&backgroundColor=d1d4f9",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Lisa&backgroundColor=ffdfbf",
  "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Tiger",
  "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Cat",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Nolan&backgroundColor=c0aede",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Jessica&backgroundColor=fdcce5",
  "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Bear",
];

// ================= 1. 注册核心逻辑 =================
export async function registerAction(formData: FormData): Promise<AuthResult> {
  const username = (formData.get("username") as string)?.trim();
  const account = (formData.get("account") as string)?.trim();
  const password = formData.get("password") as string;
  const loginMode = formData.get("loginMode") as "password" | "sms";
  const smsCode = formData.get("smsCode") as string;

  if (!username || !account)
    return { success: false, message: "数据填写不完整" };

  // 如果是手机号验证码注册模式，验证验证码
  if (loginMode === "sms" && /^\d{11}$/.test(account)) {
    if (!smsCode) {
      return { success: false, message: "请输入验证码" };
    }

    // 验证验证码是否正确
    try {
      const verifyResponse = await fetch(
        `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001"}/api/sms?account=${encodeURIComponent(account)}&code=${encodeURIComponent(smsCode)}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        },
      );

      const verifyResult = await verifyResponse.json();

      if (!verifyResult.success) {
        return {
          success: false,
          message: verifyResult.message || "验证码错误",
        };
      }
    } catch (error) {
      console.error("验证码验证失败:", error);
      return {
        success: false,
        message: "验证码验证失败，请稍后重试",
      };
    }
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { username } });
    if (existingUser)
      return {
        success: false,
        message: "用户名已被抢注，请更换其他用户名注册",
      };

    const passwordToHash =
      loginMode === "password" && password ? password : "defaultPassword123";
    const hashedPassword = await bcrypt.hash(passwordToHash, 10);

    // 生成sessionToken用于单点登录控制
    const sessionToken = randomUUID();

    // 采用嵌套写入 (Nested Writes)，保证 User 和 UserProfile 强一致性
    const newUser = await prisma.user.create({
      data: {
        id: randomUUID(),
        username,
        password: hashedPassword,
        sessionToken,
        sessionUpdatedAt: new Date(),
        userProfile: {
          create: {
            id: randomUUID(),
            phone: /^\d{11}$/.test(account) ? account : null,
            email: account.includes("@") ? account : null,
            avatar:
              DEFAULT_AVATARS[
                Math.floor(Math.random() * DEFAULT_AVATARS.length)
              ],
            level: 1,
            experience: 0,
            nickname: "新用户",
            // job、position、tags、gender 等其他信息默认为空
          },
        },
      },
      include: { userProfile: true },
    });

    // 注册成功后获取用户角色并设置 cookie
    const userRole = await getUserRole(newUser.id);
    const cookieStore = await cookies();
    // token格式: userId:role:sessionToken
    const tokenValue = `${newUser.id}:${userRole}:${sessionToken}`;
    cookieStore.set("zhige_token", tokenValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24, // 1天
      path: "/",
    });

    return {
      success: true,
      message: "注册成功，欢迎加入知阁",
      user: { ...newUser, role: userRole, sessionToken },
    };
  } catch (error: any) {
    console.error("注册事务失败:", error);

    // 处理 Prisma 唯一约束冲突错误
    if (error.code === "P2002") {
      const target = error.meta?.target?.[0] || "";
      if (target.includes("phone")) {
        return { success: false, message: "该手机号已被注册，请直接登录" };
      }
      if (target.includes("email")) {
        return { success: false, message: "该邮箱已被注册，请直接登录" };
      }
      if (target.includes("username")) {
        return {
          success: false,
          message: "用户名已被抢注，请更换其他用户名注册",
        };
      }
    }

    return { success: false, message: "系统繁忙，请稍后再试" };
  }
}

// ================= 2. 登录核心逻辑 =================
export async function loginAction(formData: FormData): Promise<AuthResult> {
  // 兼容前端发送的 username 或 account 字段
  const account = (
    (formData.get("account") as string) || (formData.get("username") as string)
  )?.trim();
  const password = formData.get("password") as string;
  const loginMode = formData.get("loginMode") as "password" | "sms";
  const rememberMe = formData.get("rememberMe") === "true";

  if (!account) return { success: false, message: "请输入账号" };

  try {
    // 高级多维查询：同时匹配 username, phone, 或 email
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: account },
          { userProfile: { phone: account } },
          { userProfile: { email: account } },
        ],
      },
      include: { userProfile: true },
    });

    if (!user) return { success: false, message: "账号未注册或输入错误" };

    if (loginMode === "password") {
      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) return { success: false, message: "密码错误，请重试" };
    }

    // 颁发通行证，从 UserRole 表获取用户角色
    const userRole = await getUserRole(user.id);
    const cookieStore = await cookies();
    const maxAge = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24; // 记住我=30天，否则1天

    // 生成唯一的sessionToken，用于单点登录控制
    const sessionToken = randomUUID();

    // 更新用户的sessionToken，这会使其他设备的登录失效
    await prisma.user.update({
      where: { id: user.id },
      data: {
        sessionToken,
        sessionUpdatedAt: new Date(),
      },
    });

    // token格式: userId:role:sessionToken
    const tokenValue = `${user.id}:${userRole}:${sessionToken}`;

    cookieStore.set("zhige_token", tokenValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge,
      path: "/",
    });

    // 检查是否是密码重置用户
    const isPasswordReset = user.userProfile?.passwordReset || false;

    // 如果是密码重置用户，登录成功后清除标记
    if (isPasswordReset && user.userProfile) {
      await prisma.userProfile.update({
        where: { userId: user.id },
        data: { passwordReset: null },
      });
    }

    // 记录用户登录信息
    await recordLogin({
      userId: user.id,
      ip: "127.0.0.1", // 模拟IP地址
      device: "PC", // 模拟设备信息
      browser: "Chrome", // 模拟浏览器信息
      os: "Windows", // 模拟操作系统信息
      location: "本地", // 模拟位置信息
      status: "success",
      message: "登录成功",
    });

    return {
      success: true,
      message: isPasswordReset
        ? "您的账号密码已经被管理员重置，为了账号安全，建议立即修改密码！"
        : "登录成功",
      user: {
        id: user.id,
        username: user.username,
        role: userRole,
        sessionToken,
        avatar: user.userProfile?.avatar,
        nickname: user.userProfile?.nickname || "",
        level: user.userProfile?.level || 1,
        passwordReset: isPasswordReset,
        ageRange: user.userProfile?.ageRange,
        location: user.userProfile?.location,
      },
    };
  } catch (error) {
    console.error("登录失败:", error);
    console.error("错误堆栈:", (error as Error).stack);
    console.error("错误详情:", JSON.stringify(error, null, 2));
    return { success: false, message: "登录鉴权服务异常" };
  }
}

// ================= 3. 注销 / 退出登录 =================
export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("zhige_token");
  return { success: true };
}

// ================= 4. 账号注销申请 (7天冷静期) =================
export async function deleteAccountAction(
  formData: FormData,
): Promise<AuthResult> {
  // 从 cookie 中获取用户ID，而不是依赖前端传递
  const cookieStore = await cookies();
  const userId = await parseUserIdFromCookie(
    cookieStore.get("zhige_token")?.value,
  );

  console.log("注销账号 - 从cookie获取的 userId:", userId);

  if (!userId) return { success: false, message: "身份校验失败，请重新登录" };

  try {
    // 检查用户是否存在
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { userProfile: true },
    });

    console.log("注销账号 - 查询结果:", user);

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    // 检查是否为管理员或超级管理员 - 不允许注销
    const userRole = await getUserRole(userId);
    const normalizedRole = userRole.toLowerCase();
    if (
      normalizedRole === "admin" ||
      normalizedRole === "super_admin" ||
      normalizedRole === "superadmin"
    ) {
      return { success: false, message: "管理员账号不支持注销功能" };
    }

    // 检查是否已经在注销流程中
    if (user.userProfile?.deletionRequestedAt) {
      return { success: false, message: "账号已经在注销流程中" };
    }

    // 标记账号为待注销状态（7天冷静期）
    await prisma.userProfile.update({
      where: { userId },
      data: {
        deletionRequestedAt: new Date(),
      },
    });

    return { success: true, message: "账号注销申请已提交，7天后将永久删除" };
  } catch (error) {
    console.error("注销账号失败:", error);
    return { success: false, message: "提交注销申请失败，请稍后重试" };
  }
}

// ================= 4.1 撤销账号注销申请 =================
export async function cancelAccountDeletionAction(
  formData: FormData,
): Promise<AuthResult> {
  // 从 cookie 中获取用户ID
  const cookieStore = await cookies();
  const userId = await parseUserIdFromCookie(
    cookieStore.get("zhige_token")?.value,
  );

  if (!userId) return { success: false, message: "身份校验失败，请重新登录" };

  try {
    // 检查用户是否存在
    const userProfile = await prisma.userProfile.findUnique({
      where: { userId },
    });

    if (!userProfile) {
      return { success: false, message: "用户资料不存在" };
    }

    // 检查是否处于注销流程中
    if (!userProfile.deletionRequestedAt) {
      return { success: false, message: "账号没有待处理的注销申请" };
    }

    // 检查是否超过7天
    const deletionDate = new Date(userProfile.deletionRequestedAt);
    const now = new Date();
    const daysSinceRequest =
      (now.getTime() - deletionDate.getTime()) / (1000 * 60 * 60 * 24);

    if (daysSinceRequest >= 7) {
      return { success: false, message: "已超过撤销期限，账号已被删除" };
    }

    // 撤销注销申请
    await prisma.userProfile.update({
      where: { userId },
      data: {
        deletionRequestedAt: null,
      },
    });

    return { success: true, message: "已撤销注销申请，欢迎回来！" };
  } catch (error) {
    console.error("撤销注销失败:", error);
    return { success: false, message: "撤销注销申请失败，请稍后重试" };
  }
}

// ================= 4.2 执行真正的账号删除 (7天后) =================
export async function executeAccountDeletionAction(
  formData: FormData,
): Promise<AuthResult> {
  const userId = formData.get("userId") as string;
  if (!userId) return { success: false, message: "身份校验失败" };

  try {
    // 检查用户是否存在且处于注销流程中
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { userProfile: true },
    });

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    if (!user.userProfile?.deletionRequestedAt) {
      return { success: false, message: "账号没有注销申请" };
    }

    // 检查是否超过7天
    const deletionDate = new Date(user.userProfile.deletionRequestedAt);
    const now = new Date();
    const daysSinceRequest =
      (now.getTime() - deletionDate.getTime()) / (1000 * 60 * 60 * 24);

    if (daysSinceRequest < 7) {
      return { success: false, message: "7天冷静期未满，无法删除" };
    }

    // 执行真正的删除操作
    // 💡 知阁规范：由于我们在 Schema 中设置了 onDelete: Cascade
    // 只要删除 User，底下的 Profile, Post, Resource 都会被数据库自动清理
    await prisma.user.delete({
      where: { id: userId },
    });

    const cookieStore = await cookies();
    cookieStore.delete("zhige_token");

    return { success: true, message: "账号已彻底注销，江湖再见" };
  } catch (error) {
    console.error("执行账号删除失败:", error);
    return { success: false, message: "删除账号失败，请稍后重试" };
  }
}

// ================= 5. 重置密码（手机号 - 验证码模式） =================
export async function resetPasswordAction(
  formData: FormData,
): Promise<AuthResult> {
  const account = (formData.get("account") as string)?.trim();
  const code = formData.get("code") as string;
  const newPassword = formData.get("newPassword") as string;

  if (!account) {
    return { success: false, message: "请填写您的账号" };
  }

  if (!code) {
    return { success: false, message: "请填写验证码" };
  }

  if (code !== "123456") {
    return { success: false, message: "验证码不正确，请检查后重试" };
  }

  if (!newPassword || newPassword.length < 6) {
    return { success: false, message: "密码长度需要至少6位" };
  }

  try {
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: account },
          { userProfile: { phone: account } },
          { userProfile: { email: account } },
        ],
      },
      include: { userProfile: true },
    });

    if (!user) {
      return { success: false, message: "该账号尚未注册" };
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    return { success: true, message: "密码已重置，请使用新密码登录" };
  } catch (error) {
    console.error("重置密码失败:", error);
    return { success: false, message: "操作未能完成，请稍后再试" };
  }
}

// ================= 6. 发送邮件重置链接 =================
export async function sendEmailResetLinkAction(
  formData: FormData,
): Promise<AuthResult> {
  const email = (formData.get("email") as string)?.trim();

  if (!email) {
    return { success: false, message: "请填写邮箱地址" };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, message: "邮箱格式不正确" };
  }

  try {
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ username: email }, { userProfile: { email: email } }],
      },
      include: { userProfile: true },
    });

    if (!user) {
      return { success: false, message: "该邮箱尚未注册" };
    }

    // 生成重置令牌（模拟）
    const resetToken = Math.random().toString(36).substring(2, 15);

    // TODO: 实际项目中应该：
    // 1. 将 resetToken 保存到数据库，设置过期时间
    // 2. 调用邮件服务发送重置链接邮件
    // 3. 邮件内容包含重置链接：/reset-password?token=xxx&email=xxx

    console.log(`[模拟邮件] 向 ${email} 发送密码重置链接，令牌：${resetToken}`);

    return { success: true, message: "重置链接已发送至您的邮箱，请查收" };
  } catch (error) {
    console.error("发送重置邮件失败:", error);
    return { success: false, message: "发送失败，请稍后再试" };
  }
}

// ================= 7. 检查账号是否存在（实时验证） =================
export async function checkAccountExistsAction(
  formData: FormData,
): Promise<AuthResult> {
  const account = (formData.get("account") as string)?.trim();

  if (!account) {
    return { success: false, message: "请输入账号" };
  }

  try {
    // 检查手机号或邮箱是否已存在
    const existingProfile = await prisma.userProfile.findFirst({
      where: {
        OR: [{ phone: account }, { email: account }],
      },
    });

    if (existingProfile) {
      const isPhone = /^1[3-9]\d{9}$/.test(account);
      return {
        success: false,
        message: isPhone ? "该手机号已被注册" : "该邮箱 已被注册",
      };
    }

    return { success: true, message: "账号可用" };
  } catch (error) {
    console.error("检查账号存在性失败:", error);
    return { success: false, message: "检查失败，请稍后再试" };
  }
}

// ================= 8. 发送短信验证码 =================
export async function sendSmsCodeAction(
  formData: FormData,
): Promise<AuthResult> {
  const phone = (formData.get("phone") as string)?.trim();

  if (!phone) {
    return { success: false, message: "请输入手机号" };
  }

  if (!/^1[3-9]\d{9}$/.test(phone)) {
    return { success: false, message: "手机号格式不正确" };
  }

  try {
    // 检查手机号是否已绑定
    const profile = await prisma.userProfile.findFirst({
      where: { phone },
    });

    if (!profile) {
      return { success: false, message: "该手机号未绑定任何账号" };
    }

    // TODO: 实际项目中应该调用短信服务发送验证码
    // 这里模拟发送成功
    console.log(`[模拟短信] 向 ${phone} 发送验证码：123456`);

    return { success: true, message: "验证码已发送" };
  } catch (error) {
    console.error("发送验证码失败:", error);
    return { success: false, message: "发送验证码失败，请稍后再试" };
  }
}

// ================= 9. 修改密码（已登录用户） =================
export async function changePasswordAction(
  formData: FormData,
): Promise<AuthResult> {
  const mode = formData.get("mode") as string;
  const newPassword = formData.get("newPassword") as string;

  // 从 cookie 中获取用户ID
  const cookieStore = await cookies();
  const userId = await parseUserIdFromCookie(
    cookieStore.get("zhige_token")?.value,
  );

  if (!userId) {
    return { success: false, message: "身份校验失败，请重新登录" };
  }

  if (!newPassword) {
    return { success: false, message: "请输入新密码" };
  }

  if (newPassword.length < 6) {
    return { success: false, message: "新密码长度不能少于6位" };
  }

  if (newPassword.length > 20) {
    return { success: false, message: "新密码长度不能超过20位" };
  }

  try {
    // 查找用户
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { userProfile: true },
    });

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    // 根据模式进行不同的验证
    if (mode === "remember") {
      // 记得密码模式 - 验证当前密码
      const currentPassword = formData.get("currentPassword") as string;

      if (!currentPassword) {
        return { success: false, message: "请输入当前密码" };
      }

      const isValid = await bcrypt.compare(currentPassword, user.password);
      if (!isValid) {
        return { success: false, message: "当前密码不正确" };
      }

      // 检查新密码是否与当前密码相同
      const isSamePassword = await bcrypt.compare(newPassword, user.password);
      if (isSamePassword) {
        return { success: false, message: "新密码不能与当前密码相同" };
      }
    } else if (mode === "forget") {
      // 忘记密码模式 - 验证手机号和验证码
      const phone = (formData.get("phone") as string)?.trim();
      const code = formData.get("code") as string;

      if (!phone) {
        return { success: false, message: "请输入手机号" };
      }

      if (!/^1[3-9]\d{9}$/.test(phone)) {
        return { success: false, message: "手机号格式不正确" };
      }

      if (!code) {
        return { success: false, message: "请输入验证码" };
      }

      // 验证手机号是否与当前用户绑定的一致
      if (user.userProfile?.phone !== phone) {
        return { success: false, message: "手机号与当前账号绑定的不一致" };
      }

      // 验证验证码（模拟：123456）
      if (code !== "123456") {
        return { success: false, message: "验证码不正确" };
      }
    }

    // 加密新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 更新密码
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    // 清除密码重置标记
    if (user.userProfile) {
      await prisma.userProfile.update({
        where: { userId: userId },
        data: { passwordReset: null },
      });
    }

    return { success: true, message: "密码修改成功" };
  } catch (error) {
    console.error("修改密码失败:", error);
    return { success: false, message: "修改密码失败，请稍后再试" };
  }
}

// ================= 社交账号登录/注册 =================
interface SocialLoginParams {
  platform: "wechat" | "qq" | "weibo" | "alipay";
  socialId: string;
  type: "login" | "register";
}

export async function socialLoginAction(params: SocialLoginParams) {
  const { platform, socialId, type } = params;

  try {
    // 根据平台查找用户
    let existingUser = null;

    if (platform === "wechat") {
      existingUser = await prisma.user.findFirst({
        where: { userProfile: { wechatId: socialId } },
        include: { userProfile: true },
      });
    } else if (platform === "qq") {
      existingUser = await prisma.user.findFirst({
        where: { userProfile: { qqId: socialId } },
        include: { userProfile: true },
      });
    } else if (platform === "weibo") {
      existingUser = await prisma.user.findFirst({
        where: { userProfile: { weiboId: socialId } },
        include: { userProfile: true },
      });
    } else if (platform === "alipay") {
      existingUser = await prisma.user.findFirst({
        where: { userProfile: { alipayId: socialId } },
        include: { userProfile: true },
      });
    }

    // 登录模式
    if (type === "login") {
      if (!existingUser) {
        return {
          success: false,
          message: "该社交账号未绑定任何用户，请先注册",
        };
      }

      // 生成唯一的sessionToken，用于单点登录控制
      const sessionToken = randomUUID();

      // 更新用户的sessionToken，这会使其他设备的登录失效
      await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          sessionToken,
          sessionUpdatedAt: new Date(),
        },
      });

      // 设置登录 cookie，从 UserRole 表获取用户角色
      const userRole = await getUserRole(existingUser.id);
      const cookieStore = await cookies();
      const tokenValue = `${existingUser.id}:${userRole}:${sessionToken}`;
      cookieStore.set("zhige_token", tokenValue, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 7, // 7天
        path: "/",
      });

      return {
        success: true,
        message: "登录成功",
        data: {
          id: existingUser.id,
          username: existingUser.username,
          role: userRole,
          sessionToken,
          ...existingUser.userProfile,
        },
        isNewUser: false,
      };
    }

    // 注册模式
    if (type === "register") {
      if (existingUser) {
        return { success: false, message: "该社交账号已注册，请直接登录" };
      }

      // 生成随机用户名
      const randomSuffix = Math.random().toString(36).substring(2, 8);
      const username = `${platform}_user_${randomSuffix}`;

      // 生成随机密码
      const randomPassword = Math.random().toString(36).substring(2, 15);
      const hashedPassword = await bcrypt.hash(randomPassword, 10);

      // 创建用户
      const newUser = await prisma.user.create({
        data: {
          id: randomUUID(),
          username,
          password: hashedPassword,
          userProfile: {
            create: {
              avatar:
                DEFAULT_AVATARS[
                  Math.floor(Math.random() * DEFAULT_AVATARS.length)
                ],
              level: 1,
              experience: 0,
              // 根据平台设置对应的社交账号ID
              ...(platform === "wechat" && { wechatId: socialId }),
              ...(platform === "qq" && { qqId: socialId }),
              ...(platform === "weibo" && { weiboId: socialId }),
              ...(platform === "alipay" && { alipayId: socialId }),
            },
          },
        },
        include: { userProfile: true },
      });

      // 生成唯一的sessionToken，用于单点登录控制
      const sessionToken = randomUUID();

      // 更新用户的sessionToken
      await prisma.user.update({
        where: { id: newUser.id },
        data: {
          sessionToken,
          sessionUpdatedAt: new Date(),
        },
      });

      // 设置登录 cookie，使用 userId:role:sessionToken 格式
      const cookieStore = await cookies();
      const normalizedRole = "user";
      const tokenValue = `${newUser.id}:${normalizedRole}:${sessionToken}`;
      cookieStore.set("zhige_token", tokenValue, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24, // 1天
        path: "/",
      });

      return {
        success: true,
        message: "注册成功",
        data: {
          id: newUser.id,
          username: newUser.username,
          role: normalizedRole,
          sessionToken,
          ...newUser.userProfile,
        },
        isNewUser: true,
      };
    }

    return { success: false, message: "未知的操作类型" };
  } catch (error) {
    console.error("社交账号登录/注册失败:", error);
    return { success: false, message: "操作失败，请稍后再试" };
  }
}

// ================= 忘记密码相关功能 =================

// 1. 验证用户名和账号（第一步）
export async function verifyUsernameAndAccount(
  formData: FormData,
): Promise<AuthResult> {
  const username = (formData.get("username") as string)?.trim();
  const account = (formData.get("account") as string)?.trim();

  if (!username) {
    return { success: false, message: "请输入用户名" };
  }

  if (!account) {
    return { success: false, message: "请输入手机号或邮箱" };
  }

  try {
    // 验证用户名和账号是否匹配
    const user = await prisma.user.findFirst({
      where: {
        username: username,
        OR: [
          { userProfile: { phone: account } },
          { userProfile: { email: account } },
        ],
      },
      include: { userProfile: true },
    });

    if (!user) {
      return {
        success: false,
        message: "用户名与手机号/邮箱不匹配，请检查后重试",
      };
    }

    return {
      success: true,
      message: "验证通过，请继续验证身份",
    };
  } catch (error) {
    console.error("验证用户名和账号失败:", error);
    return { success: false, message: "操作未能完成，请稍后再试" };
  }
}

// 2. 发送验证码（第二步）
export async function sendVerificationCode(
  formData: FormData,
): Promise<AuthResult> {
  const account = (formData.get("account") as string)?.trim();
  const type = formData.get("type") as "phone" | "email";

  if (!account) {
    return { success: false, message: "请输入账号" };
  }

  if (type !== "phone" && type !== "email") {
    return { success: false, message: "验证类型不正确" };
  }

  try {
    // 查找用户
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { userProfile: { phone: account } },
          { userProfile: { email: account } },
        ],
      },
      include: { userProfile: true },
    });

    if (!user) {
      return { success: false, message: "该账号不存在" };
    }

    // 生成 6 位验证码
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 分钟有效期

    // 保存验证码到数据库（使用 user_profile 的 password_reset 字段临时存储）
    // 格式：code:expiresAt
    const resetData = `${code}:${expiresAt.getTime()}`;
    await prisma.userProfile.update({
      where: { userId: user.id },
      data: { passwordReset: resetData },
    });

    // TODO: 实际项目中应该调用短信/邮件服务发送验证码
    console.log(`[模拟验证码] 向 ${account} 发送验证码：${code}`);

    if (type === "phone") {
      return {
        success: true,
        message: "验证码已发送至您的手机",
      };
    } else {
      return {
        success: true,
        message: "验证码已发送至您的邮箱",
      };
    }
  } catch (error) {
    console.error("发送验证码失败:", error);
    return { success: false, message: "发送失败，请稍后再试" };
  }
}

// 3. 验证验证码（第二步）
export async function verifyCode(formData: FormData): Promise<AuthResult> {
  const account = (formData.get("account") as string)?.trim();
  const code = formData.get("code") as string;
  const type = formData.get("type") as "phone" | "email";

  if (!account || !code) {
    return { success: false, message: "请输入账号和验证码" };
  }

  try {
    // 查找用户
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { userProfile: { phone: account } },
          { userProfile: { email: account } },
        ],
      },
      include: { userProfile: true },
    });

    if (!user) {
      return { success: false, message: "该账号不存在" };
    }

    // 验证验证码
    if (!user.userProfile?.passwordReset) {
      return { success: false, message: "验证码已过期，请重新发送" };
    }

    const [storedCode, expiresAtStr] =
      user.userProfile.passwordReset.split(":");
    const expiresAt = new Date(parseInt(expiresAtStr));

    if (new Date() > expiresAt) {
      return { success: false, message: "验证码已过期，请重新发送" };
    }

    if (code !== storedCode) {
      return { success: false, message: "验证码不正确，请检查后重试" };
    }

    return {
      success: true,
      message: "验证通过，请设置新密码",
    };
  } catch (error) {
    console.error("验证验证码失败:", error);
    return { success: false, message: "验证失败，请稍后再试" };
  }
}

// 4. 重置密码（第三步）
export async function resetPasswordWithCode(
  formData: FormData,
): Promise<AuthResult> {
  const username = (formData.get("username") as string)?.trim();
  const account = (formData.get("account") as string)?.trim();
  const newPassword = formData.get("newPassword") as string;

  if (!username || !account) {
    return { success: false, message: "账号信息不完整" };
  }

  if (!newPassword || newPassword.length < 6) {
    return { success: false, message: "密码长度需要至少 6 位" };
  }

  try {
    // 查找用户
    const user = await prisma.user.findFirst({
      where: {
        username: username,
        OR: [
          { userProfile: { phone: account } },
          { userProfile: { email: account } },
        ],
      },
      include: { userProfile: true },
    });

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    // 验证验证码是否已验证（检查 passwordReset 字段）
    if (!user.userProfile?.passwordReset) {
      return {
        success: false,
        message: "请先完成身份验证",
      };
    }

    // 更新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    // 清除密码重置标记
    await prisma.userProfile.update({
      where: { userId: user.id },
      data: { passwordReset: null },
    });

    return {
      success: true,
      message: "密码重置成功，请使用新密码登录",
    };
  } catch (error) {
    console.error("重置密码失败:", error);
    return { success: false, message: "操作未能完成，请稍后再试" };
  }
}
