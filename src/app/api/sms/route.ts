import { NextRequest, NextResponse } from "next/server";

// 内存存储验证码（生产环境应该用 Redis）
const smsCodeStore = new Map<
  string,
  { code: string; expiresAt: number; count: number }
>();

// 生成 6 位随机验证码
function generateSmsCode(): string {
  return Math.random().toString().slice(-6).padStart(6, "0");
}

// 清理过期的验证码
function cleanupExpiredCodes() {
  const now = Date.now();
  for (const [key, value] of smsCodeStore.entries()) {
    if (value.expiresAt < now) {
      smsCodeStore.delete(key);
    }
  }
}

// 定期清理（每 5 分钟）
setInterval(cleanupExpiredCodes, 5 * 60 * 1000);

export async function POST(request: NextRequest) {
  try {
    const { account, type } = await request.json();

    if (!account) {
      return NextResponse.json(
        { success: false, message: "缺少手机号或邮箱" },
        { status: 400 },
      );
    }

    // 验证账号格式
    const isPhone = /^\d{11}$/.test(account);
    const isEmail = account.includes("@");

    if (!isPhone && !isEmail) {
      return NextResponse.json(
        { success: false, message: "请输入有效的手机号或邮箱" },
        { status: 400 },
      );
    }

    // 检查发送频率限制
    const now = Date.now();
    const existingCode = smsCodeStore.get(account);

    if (existingCode && existingCode.count >= 3) {
      // 1 小时内最多发送 3 次
      const oneHourAgo = now - 60 * 60 * 1000;
      if (existingCode.expiresAt > oneHourAgo) {
        return NextResponse.json(
          {
            success: false,
            message: "发送次数过多，请 1 小时后再试",
          },
          { status: 429 },
        );
      }
    }

    // 生成验证码
    const code = generateSmsCode();
    const expiresAt = now + 5 * 60 * 1000; // 5 分钟有效期

    // 存储验证码
    smsCodeStore.set(account, {
      code,
      expiresAt,
      count: (existingCode?.count || 0) + 1,
    });

    console.log(`发送验证码到 ${account}: ${code}`);

    // TODO: 实际项目中应该调用短信服务商 API 发送短信
    // 例如：阿里云短信、腾讯云短信等

    return NextResponse.json({
      success: true,
      message: "验证码已发送",
      code: process.env.NODE_ENV === "development" ? code : undefined, // 开发环境返回验证码用于测试
    });
  } catch (error) {
    console.error("发送验证码失败:", error);
    return NextResponse.json(
      {
        success: false,
        message: "发送验证码失败，请稍后重试",
      },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  const account = request.nextUrl.searchParams.get("account");
  const code = request.nextUrl.searchParams.get("code");

  if (!account || !code) {
    return NextResponse.json(
      { success: false, message: "缺少参数" },
      { status: 400 },
    );
  }

  // 验证验证码
  const stored = smsCodeStore.get(account);

  if (!stored) {
    return NextResponse.json(
      { success: false, message: "验证码已过期或未发送" },
      { status: 400 },
    );
  }

  if (stored.expiresAt < Date.now()) {
    smsCodeStore.delete(account);
    return NextResponse.json(
      { success: false, message: "验证码已过期" },
      { status: 400 },
    );
  }

  if (stored.code !== code) {
    return NextResponse.json(
      { success: false, message: "验证码错误" },
      { status: 400 },
    );
  }

  // 验证成功后删除验证码（防止重复使用）
  smsCodeStore.delete(account);

  return NextResponse.json({
    success: true,
    message: "验证码正确",
  });
}
