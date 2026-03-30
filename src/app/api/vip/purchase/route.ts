import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    // 检查是否有已支付的订单
    const paidOrders = await prisma.vipOrder.findMany({
      where: { 
        userId: user.id,
        status: "paid"
      },
    });

    // 如果没有已支付的订单，返回非会员状态
    if (paidOrders.length === 0) {
      return NextResponse.json({
        success: true,
        isVip: false,
        membership: null,
      });
    }

    const membership = await prisma.vipMembership.findFirst({
      where: { userId: user.id },
      include: {
        level: true,
      },
    });

    if (!membership) {
      return NextResponse.json({
        success: true,
        isVip: false,
        membership: null,
      });
    }

    const now = new Date();
    const isExpired = new Date(membership.endDate) < now;

    if (isExpired && membership.status !== "expired") {
      await prisma.vipMembership.update({
        where: { id: membership.id },
        data: { status: "expired" },
      });
    }

    const isVip = !isExpired && membership.status === "active";

    return NextResponse.json({
      success: true,
      isVip: isVip,
      membership: {
        id: membership.id,
        levelId: membership.levelId,
        levelName: membership.level.name,
        level: membership.level.level,
        startDate: membership.startDate.toISOString(),
        endDate: membership.endDate.toISOString(),
        status: isExpired ? "expired" : membership.status,
        autoRenew: membership.autoRenew,
        totalSpent: Number(membership.totalSpent),
        privileges: membership.level.privileges
          ? JSON.parse(membership.level.privileges)
          : [],
        discount: Number(membership.level.discount),
        daysRemaining: Math.max(
          0,
          Math.ceil(
            (new Date(membership.endDate).getTime() - now.getTime()) /
              (1000 * 60 * 60 * 24),
          ),
        ),
      },
    });
  } catch (error) {
    console.error("获取VIP信息失败:", error);
    return NextResponse.json({ error: "获取VIP信息失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    const body = await request.json();
    const {
      action,
      levelId,
      paymentType = "balance",
      autoRenew = false,
      createOrderOnly = false,
    } = body;

    if (action === "purchase") {
      return await handlePurchase(
        user.id,
        levelId,
        paymentType,
        autoRenew,
        createOrderOnly,
      );
    }

    if (action === "renew") {
      return await handleRenew(
        user.id,
        levelId,
        paymentType,
        autoRenew,
        createOrderOnly,
      );
    }

    if (action === "upgrade") {
      return await handleUpgrade(
        user.id,
        levelId,
        paymentType,
        createOrderOnly,
      );
    }

    if (action === "toggle-auto-renew") {
      return await handleToggleAutoRenew(user.id);
    }

    return NextResponse.json({ error: "无效的操作" }, { status: 400 });
  } catch (error) {
    console.error("VIP操作失败:", error);
    return NextResponse.json(
      { error: "VIP操作失败", details: String(error) },
      { status: 500 },
    );
  }
}

async function handlePurchase(
  userId: string,
  levelId: number,
  paymentType: string,
  autoRenew: boolean,
  createOrderOnly: boolean,
) {
  console.log(
    "handlePurchase: userId:",
    userId,
    "levelId:",
    levelId,
    "paymentType:",
    paymentType,
    "createOrderOnly:",
    createOrderOnly,
  );

  const level = await prisma.vipLevel.findUnique({
    where: { id: levelId, isActive: true },
  });

  if (!level) {
    console.log("handlePurchase: VIP等级不存在，levelId:", levelId);
    return NextResponse.json(
      { error: "VIP等级不存在或已下架" },
      { status: 400 },
    );
  }
  console.log("handlePurchase: 找到VIP等级:", level.name, "价格:", level.price);

  // 检查是否有已支付的订单（以订单记录为准）
  const paidOrders = await prisma.vipOrder.findMany({
    where: { 
      userId,
      status: "paid"
    },
  });

  // 只有存在已支付订单时，才检查会员资格
  if (paidOrders.length > 0) {
    const existingMembership = await prisma.vipMembership.findFirst({
      where: { userId },
    });

    if (existingMembership && existingMembership.status === "active") {
      console.log("handlePurchase: 用户已有活跃会员");
      return NextResponse.json(
        { error: "您已有VIP会员，请选择续费或升级" },
        { status: 400 },
      );
    }
  }

  const price = Number(level.price);

  // 创建订单 - 让Prisma自动生成UUID
  const now = new Date();
  const order = await prisma.vipOrder.create({
    data: {
      userId,
      levelId: level.id,
      amount: level.price,
      status: "pending",
      paymentType: paymentType,
      createdAt: now,
    },
  });
  console.log(
    "handlePurchase: 订单创建成功，orderId:",
    order.id,
    "状态:",
    order.status,
  );

  // 如果只创建订单，不支付
  if (createOrderOnly) {
    console.log("handlePurchase: 只创建订单，返回orderId");
    return NextResponse.json({
      success: true,
      orderId: order.id,
      message: "订单创建成功",
    });
  }

  // 处理支付
  const paymentResult = await processPayment(
    order.id,
    userId,
    price,
    paymentType,
  );

  if (!paymentResult.success) {
    await prisma.vipOrder.update({
      where: { id: order.id },
      data: { status: "failed" },
    });
    return NextResponse.json({
      success: false,
      error: paymentResult.error || "支付失败",
      orderId: order.id,
    });
  }

  // 支付成功，创建会员
  const endDate = new Date(
    now.getTime() + level.duration * 24 * 60 * 60 * 1000,
  );

  const membershipId = `VIM${Date.now()}${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  const membership = await prisma.vipMembership.create({
    data: {
      id: membershipId,
      userId,
      levelId: level.id,
      startDate: now,
      endDate,
      status: "active",
      autoRenew,
      totalSpent: level.price,
      createdAt: now,
      updatedAt: now,
    },
  });

  await prisma.vipOrder.update({
    where: { id: order.id },
    data: {
      status: "paid",
      paidAt: now,
      membershipId: membership.id,
    },
  });

  // 添加VIP角色，并移除user角色
  // 从数据库查询角色ID，而不是硬编码
  try {
    console.log("[VIP Purchase] 开始更新用户角色, userId:", userId);
    const vipRoleConfig = await prisma.roleConfig.findUnique({
      where: { roleId: "vip" },
    });
    const userRoleConfig = await prisma.roleConfig.findUnique({
      where: { roleId: "user" },
    });
    console.log("[VIP Purchase] vipRoleConfig:", vipRoleConfig, "userRoleConfig:", userRoleConfig);

    if (vipRoleConfig && userRoleConfig) {
      const existingVipRole = await prisma.userRole.findFirst({
        where: { userId, roleId: vipRoleConfig.roleId },
      });
      console.log("[VIP Purchase] existingVipRole:", existingVipRole);

      if (!existingVipRole) {
        await prisma.userRole.create({
          data: {
            userId,
            roleId: vipRoleConfig.roleId,
          },
        });
        console.log("[VIP Purchase] 已创建vip角色记录");
      }

      // 移除user角色，确保用户只显示VIP角色
      await prisma.userRole.deleteMany({
        where: {
          userId,
          roleId: userRoleConfig.roleId,
        },
      });
      console.log("[VIP Purchase] 已删除user角色记录");

      // 同时更新user表的role字段（用于后台管理系统显示）
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { role: "vip" },
      });
      console.log("[VIP Purchase] 已更新user.role为vip:", updatedUser);
    } else {
      console.error("[VIP Purchase] 角色配置不存在，跳过角色管理");
    }
  } catch (error) {
    console.error("[VIP Purchase] 角色管理失败:", error);
    // 角色管理失败不影响VIP购买流程，继续执行
  }

  return NextResponse.json({
    success: true,
    message: "VIP购买成功",
    membership: {
      id: membership.id,
      levelName: level.name,
      startDate: membership.startDate.toISOString(),
      endDate: membership.endDate.toISOString(),
      status: membership.status,
      autoRenew: membership.autoRenew,
    },
    order: {
      id: order.id,
      amount: price,
      transactionId: paymentResult.transactionId,
    },
  });
}

async function handleRenew(
  userId: string,
  levelId: number | undefined,
  paymentType: string,
  autoRenew: boolean,
  createOrderOnly: boolean,
) {
  // 检查是否有已支付的订单（以订单记录为准）
  const paidOrders = await prisma.vipOrder.findMany({
    where: { 
      userId,
      status: "paid"
    },
  });

  // 如果没有已支付订单，则不是会员
  if (paidOrders.length === 0) {
    return NextResponse.json(
      { error: "您还不是VIP会员，请先购买" },
      { status: 400 },
    );
  }

  const existingMembership = await prisma.vipMembership.findFirst({
    where: { userId },
    include: { level: true },
  });

  if (!existingMembership) {
    return NextResponse.json(
      { error: "您还不是VIP会员，请先购买" },
      { status: 400 },
    );
  }

  const targetLevelId = levelId || existingMembership.levelId;
  const level = await prisma.vipLevel.findUnique({
    where: { id: targetLevelId, isActive: true },
  });

  if (!level) {
    return NextResponse.json(
      { error: "VIP等级不存在或已下架" },
      { status: 400 },
    );
  }

  const price = Number(level.price);

  // 创建订单 - 让Prisma自动生成UUID
  const now = new Date();
  const order = await prisma.vipOrder.create({
    data: {
      userId,
      levelId: level.id,
      amount: level.price,
      status: "pending",
      paymentType: paymentType,
      membershipId: existingMembership.id,
      createdAt: now,
    },
  });

  // 如果只创建订单，不支付
  if (createOrderOnly) {
    return NextResponse.json({
      success: true,
      orderId: order.id,
      message: "订单创建成功",
    });
  }

  // 处理支付
  const paymentResult = await processPayment(
    order.id,
    userId,
    price,
    paymentType,
  );

  if (!paymentResult.success) {
    await prisma.vipOrder.update({
      where: { id: order.id },
      data: { status: "failed" },
    });
    return NextResponse.json({
      success: false,
      error: paymentResult.error || "支付失败",
      orderId: order.id,
    });
  }

  let newEndDate: Date;

  if (existingMembership.status === "expired") {
    newEndDate = new Date(now.getTime() + level.duration * 24 * 60 * 60 * 1000);
  } else {
    newEndDate = new Date(
      new Date(existingMembership.endDate).getTime() +
        level.duration * 24 * 60 * 60 * 1000,
    );
  }

  const updatedMembership = await prisma.vipMembership.update({
    where: { id: existingMembership.id },
    data: {
      levelId: level.id,
      endDate: newEndDate,
      status: "active",
      autoRenew,
      totalSpent: { increment: level.price },
    },
  });

  await prisma.vipOrder.update({
    where: { id: order.id },
    data: {
      status: "paid",
      paidAt: now,
    },
  });

  return NextResponse.json({
    success: true,
    message: "VIP续费成功",
    membership: {
      id: updatedMembership.id,
      levelName: level.name,
      startDate: updatedMembership.startDate.toISOString(),
      endDate: updatedMembership.endDate.toISOString(),
      status: updatedMembership.status,
      autoRenew: updatedMembership.autoRenew,
    },
    order: {
      id: order.id,
      amount: price,
      transactionId: paymentResult.transactionId,
    },
  });
}

async function handleUpgrade(
  userId: string,
  targetLevelId: number,
  paymentType: string,
  createOrderOnly: boolean,
) {
  // 检查是否有已支付的订单（以订单记录为准）
  const paidOrders = await prisma.vipOrder.findMany({
    where: { 
      userId,
      status: "paid"
    },
  });

  // 如果没有已支付订单，则不是会员
  if (paidOrders.length === 0) {
    return NextResponse.json(
      { error: "您还不是VIP会员，请先购买" },
      { status: 400 },
    );
  }

  const existingMembership = await prisma.vipMembership.findFirst({
    where: { userId },
    include: { level: true },
  });

  if (!existingMembership) {
    return NextResponse.json(
      { error: "您还不是VIP会员，请先购买" },
      { status: 400 },
    );
  }

  const targetLevel = await prisma.vipLevel.findUnique({
    where: { id: targetLevelId, isActive: true },
  });

  if (!targetLevel) {
    return NextResponse.json(
      { error: "目标VIP等级不存在或已下架" },
      { status: 400 },
    );
  }

  if (targetLevel.level <= existingMembership.level.level) {
    return NextResponse.json(
      { error: "只能升级到更高级别的VIP" },
      { status: 400 },
    );
  }

  const priceDifferenceNumber =
    Number(targetLevel.price) - Number(existingMembership.level.price);

  // 创建订单 - 让Prisma自动生成UUID
  const now = new Date();
  const order = await prisma.vipOrder.create({
    data: {
      userId,
      levelId: targetLevel.id,
      amount: priceDifferenceNumber,
      status: "pending",
      paymentType: paymentType,
      membershipId: existingMembership.id,
      createdAt: now,
    },
  });

  // 如果只创建订单，不支付
  if (createOrderOnly) {
    return NextResponse.json({
      success: true,
      orderId: order.id,
      message: "订单创建成功",
    });
  }

  // 处理支付
  const paymentResult = await processPayment(
    order.id,
    userId,
    priceDifferenceNumber,
    paymentType,
  );

  if (!paymentResult.success) {
    await prisma.vipOrder.update({
      where: { id: order.id },
      data: { status: "failed" },
    });
    return NextResponse.json({
      success: false,
      error: paymentResult.error || "支付失败",
      orderId: order.id,
    });
  }

  const remainingDays = Math.max(
    0,
    Math.ceil(
      (new Date(existingMembership.endDate).getTime() - now.getTime()) /
        (1000 * 60 * 60 * 24),
    ),
  );

  const newEndDate = new Date(
    now.getTime() +
      (remainingDays + targetLevel.duration) * 24 * 60 * 60 * 1000,
  );

  const updatedMembership = await prisma.vipMembership.update({
    where: { id: existingMembership.id },
    data: {
      levelId: targetLevel.id,
      endDate: newEndDate,
      totalSpent: { increment: priceDifferenceNumber },
    },
  });

  await prisma.vipOrder.update({
    where: { id: order.id },
    data: {
      status: "paid",
      paidAt: now,
    },
  });

  return NextResponse.json({
    success: true,
    message: "VIP 升级成功",
    membership: {
      id: updatedMembership.id,
      levelName: targetLevel.name,
      startDate: updatedMembership.startDate.toISOString(),
      endDate: updatedMembership.endDate.toISOString(),
      status: updatedMembership.status,
    },
    order: {
      id: order.id,
      amount: priceDifferenceNumber,
      transactionId: paymentResult.transactionId,
    },
  });
}

async function handleToggleAutoRenew(userId: string) {
  // 检查是否有已支付的订单（以订单记录为准）
  const paidOrders = await prisma.vipOrder.findMany({
    where: { 
      userId,
      status: "paid"
    },
  });

  // 如果没有已支付订单，则不是会员
  if (paidOrders.length === 0) {
    return NextResponse.json({ error: "您还不是VIP会员" }, { status: 400 });
  }

  const existingMembership = await prisma.vipMembership.findFirst({
    where: { userId },
  });

  if (!existingMembership) {
    return NextResponse.json({ error: "您还不是VIP会员" }, { status: 400 });
  }

  const updatedMembership = await prisma.vipMembership.update({
    where: { id: existingMembership.id },
    data: { autoRenew: !existingMembership.autoRenew },
  });

  return NextResponse.json({
    success: true,
    message: updatedMembership.autoRenew ? "已开启自动续费" : "已关闭自动续费",
    autoRenew: updatedMembership.autoRenew,
  });
}

// 处理支付
async function processPayment(
  orderId: string,
  userId: string,
  amount: number,
  paymentType: string,
): Promise<{ success: boolean; transactionId?: string; error?: string }> {
  const transactionId = `VIP${Date.now()}${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  switch (paymentType) {
    case "balance":
      return await processBalancePayment(userId, amount, transactionId);

    case "wechat":
      return await processWechatPayment(orderId, amount, transactionId);

    case "alipay":
      return await processAlipayPayment(orderId, amount, transactionId);

    case "unionpay":
      return await processUnionPayPayment(orderId, amount, transactionId);

    default:
      return { success: false, error: "不支持的支付方式" };
  }
}

// 余额支付
async function processBalancePayment(
  userId: string,
  amount: number,
  transactionId: string,
): Promise<{ success: boolean; transactionId?: string; error?: string }> {
  try {
    // 获取用户余额
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userProfile: {
          select: { points: true },
        },
      },
    });

    if (!user) {
      return { success: false, error: "用户不存在" };
    }

    // VIP价格单位是人民币（元），积分单位是PT
    // 兑换比例：1元 = 10积分
    const requiredPoints = Math.ceil(amount * 10);

    if (!user.userProfile || user.userProfile.points < requiredPoints) {
      return { success: false, error: "余额不足，请充值或选择其他支付方式" };
    }

    // 扣除余额（积分）
    await prisma.userProfile.update({
      where: { userId },
      data: { points: { decrement: requiredPoints } },
    });

    // 创建资产记录
    await prisma.assetRecord.create({
      data: {
        userId,
        assetType: "points",
        tradeType: "expense",
        actionName: "购买VIP会员",
        amountDisplay: `-${requiredPoints}积分`,
      },
    });

    return { success: true, transactionId };
  } catch (error) {
    console.error("余额支付失败:", error);
    return { success: false, error: "余额支付失败" };
  }
}

// 微信支付（模拟）
async function processWechatPayment(
  orderId: string,
  amount: number,
  transactionId: string,
): Promise<{ success: boolean; transactionId?: string; error?: string }> {
  // 模拟微信支付处理
  // 实际项目中需要调用微信支付API
  console.log(`微信支付订单: ${orderId}, 金额: ${amount}`);

  // 模拟支付成功
  return { success: true, transactionId: `WX${transactionId}` };
}

// 支付宝支付（模拟）
async function processAlipayPayment(
  orderId: string,
  amount: number,
  transactionId: string,
): Promise<{ success: boolean; transactionId?: string; error?: string }> {
  // 模拟支付宝支付处理
  // 实际项目中需要调用支付宝API
  console.log(`支付宝支付订单: ${orderId}, 金额: ${amount}`);

  // 模拟支付成功
  return { success: true, transactionId: `ALI${transactionId}` };
}

// 银联支付（模拟）
async function processUnionPayPayment(
  orderId: string,
  amount: number,
  transactionId: string,
): Promise<{ success: boolean; transactionId?: string; error?: string }> {
  // 模拟银联支付处理
  // 实际项目中需要调用银联支付API
  console.log(`银联支付订单: ${orderId}, 金额: ${amount}`);

  // 模拟支付成功
  return { success: true, transactionId: `UNION${transactionId}` };
}
