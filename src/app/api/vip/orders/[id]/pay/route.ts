import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: orderId } = await params;
    console.log("支付API调用，订单ID:", orderId);

    const user = await getAuthUser();
    if (!user) {
      console.log("支付API: 用户未登录");
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }
    console.log("支付API: 用户ID:", user.id);

    const body = await request.json();
    const { paymentType } = body;
    console.log("支付API: 支付方式:", paymentType);

    // 查找订单
    const order = await prisma.vipOrder.findFirst({
      where: {
        id: orderId,
        userId: user.id,
      },
    });

    if (!order) {
      console.log("支付API: 订单不存在，orderId:", orderId, "userId:", user.id);
      return NextResponse.json({ error: "订单不存在" }, { status: 404 });
    }
    console.log(
      "支付API: 订单找到，状态:",
      order.status,
      "金额:",
      order.amount,
      "levelId:",
      order.levelId,
    );

    if (order.status !== "pending") {
      console.log("支付API: 订单状态不正确，当前状态:", order.status);
      return NextResponse.json({ error: "订单状态不正确" }, { status: 400 });
    }

    // 查询VIP等级信息
    const level = await prisma.vipLevel.findUnique({
      where: { id: order.levelId },
    });

    if (!level) {
      console.log("支付API: VIP等级不存在，levelId:", order.levelId);
      return NextResponse.json({ error: "VIP等级不存在" }, { status: 400 });
    }
    console.log("支付API: VIP等级:", level.name, "时长:", level.duration, "天");

    // 处理支付
    console.log("支付API: 开始处理支付...");
    const paymentResult = await processPayment(
      order.id,
      user.id,
      Number(order.amount),
      paymentType || order.paymentType,
    );
    console.log("支付API: 支付结果:", paymentResult);

    if (!paymentResult.success) {
      console.log("支付API: 支付失败，更新订单状态为failed");
      await prisma.vipOrder.update({
        where: { id: order.id },
        data: { status: "failed" },
      });
      return NextResponse.json({
        success: false,
        error: paymentResult.error || "支付失败",
      });
    }

    console.log("支付API: 支付成功，开始创建/更新会员...");
    // 支付成功，创建或更新会员
    const now = new Date();
    const endDate = new Date(
      now.getTime() + level.duration * 24 * 60 * 60 * 1000,
    );

    // 检查是否已有会员
    const existingMembership = await prisma.vipMembership.findUnique({
      where: { userId: user.id },
    });

    let membership;
    if (existingMembership) {
      // 续费或升级
      membership = await prisma.vipMembership.update({
        where: { id: existingMembership.id },
        data: {
          levelId: order.levelId,
          endDate:
            existingMembership.status === "active"
              ? new Date(
                  existingMembership.endDate.getTime() +
                    level.duration * 24 * 60 * 60 * 1000,
                )
              : endDate,
          status: "active",
          totalSpent: {
            increment: Number(order.amount),
          },
        },
      });
    } else {
      // 新购买
      membership = await prisma.vipMembership.create({
        data: {
          userId: user.id,
          levelId: order.levelId,
          startDate: now,
          endDate,
          status: "active",
          totalSpent: Number(order.amount),
        },
      });
    }

    // 更新订单状态
    await prisma.vipOrder.update({
      where: { id: order.id },
      data: {
        status: "paid",
        paidAt: now,
        transactionId: paymentResult.transactionId,
        membershipId: membership.id,
      },
    });

    // 添加VIP角色，并移除user角色
    // 从数据库查询角色ID，而不是硬编码
    const vipRoleConfig = await prisma.roleConfig.findUnique({
      where: { roleId: "vip" },
    });
    const userRoleConfig = await prisma.roleConfig.findUnique({
      where: { roleId: "user" },
    });

    if (!vipRoleConfig || !userRoleConfig) {
      console.error("角色配置不存在");
      return NextResponse.json({ error: "角色配置不存在" }, { status: 500 });
    }

    const existingVipRole = await prisma.userRole.findFirst({
      where: { userId: user.id, roleId: vipRoleConfig.roleId },
    });

    if (!existingVipRole) {
      await prisma.userRole.create({
        data: {
          userId: user.id,
          roleId: vipRoleConfig.roleId,
        },
      });
    }

    // 移除user角色，确保用户只显示VIP角色
    await prisma.userRole.deleteMany({
      where: {
        userId: user.id,
        roleId: userRoleConfig.roleId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "支付成功",
      membership: {
        id: membership.id,
        levelId: membership.levelId,
        endDate: membership.endDate.toISOString(),
        status: membership.status,
      },
    });
  } catch (error) {
    console.error("支付订单失败:", error);
    return NextResponse.json(
      { error: "支付失败", details: String(error) },
      { status: 500 },
    );
  }
}

// 处理支付
async function processPayment(
  orderId: string,
  userId: string,
  amount: number,
  paymentType: string,
): Promise<{ success: boolean; transactionId?: string; error?: string }> {
  try {
    console.log(
      "processPayment: 开始处理支付，orderId:",
      orderId,
      "userId:",
      userId,
      "amount:",
      amount,
      "paymentType:",
      paymentType,
    );

    // 余额支付
    if (paymentType === "balance") {
      const userProfile = await prisma.userProfile.findUnique({
        where: { userId },
      });

      console.log("processPayment: 用户余额:", userProfile?.points);

      if (!userProfile || Number(userProfile.points) < amount) {
        console.log("processPayment: 余额不足");
        return { success: false, error: "余额不足" };
      }

      // 扣除余额
      await prisma.userProfile.update({
        where: { userId },
        data: {
          points: {
            decrement: amount,
          },
        },
      });

      console.log("processPayment: 余额支付成功");
      return {
        success: true,
        transactionId: `BAL${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
      };
    }

    // 其他支付方式（模拟）
    console.log("processPayment: 模拟支付方式:", paymentType);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    console.log("processPayment: 模拟支付成功");
    return {
      success: true,
      transactionId: `${paymentType.toUpperCase()}${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
    };
  } catch (error) {
    console.error("支付处理失败:", error);
    return { success: false, error: "支付处理失败" };
  }
}
