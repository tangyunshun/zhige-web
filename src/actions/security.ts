"use server";

import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

// ================= 获取登录设备列表 =================
export async function getLoginDevices() {
  try {
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(cookieStore.get("zhige_token")?.value);

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    const devices = await prisma.loginDevice.findMany({
      where: { userId },
      orderBy: { lastActive: "desc" },
      take: 10,
    });

    return {
      success: true,
      data: devices.map((d) => ({
        id: d.id,
        deviceId: d.deviceId,
        deviceName: d.deviceName,
        browser: d.browser || "",
        os: d.os || "",
        ip: d.ip,
        location: d.location || "未知",
        lastActive: d.lastActive.toLocaleString("zh-CN", {
          timeZone: "Asia/Shanghai",
        }),
        isActive: d.isActive,
        isCurrent: d.deviceId === (process.env.CURRENT_DEVICE_ID || "current"),
      })),
    };
  } catch (error) {
    console.error("获取登录设备失败:", error);
    return { success: false, message: "获取登录设备失败" };
  }
}

// ================= 踢出设备 =================
export async function kickDevice(deviceId: string) {
  try {
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(cookieStore.get("zhige_token")?.value);

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    await prisma.loginDevice.delete({
      where: { id: deviceId },
    });

    return { success: true, message: "设备已踢出" };
  } catch (error) {
    console.error("踢出设备失败:", error);
    return { success: false, message: "踢出设备失败" };
  }
}

// ================= 获取登录日志 =================
export async function getLoginLogs() {
  try {
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(cookieStore.get("zhige_token")?.value);

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    const logs = await prisma.loginLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return {
      success: true,
      data: logs.map((log) => ({
        id: String(log.id),
        time: log.createdAt.toLocaleString("zh-CN", {
          timeZone: "Asia/Shanghai",
        }),
        ip: log.ip,
        location: log.location || "未知",
        device: log.device,
        browser: log.browser || "",
        os: log.os || "",
        status: log.status as "success" | "failed",
        message: log.message || "",
      })),
    };
  } catch (error) {
    console.error("获取登录日志失败:", error);
    return { success: false, message: "获取登录日志失败" };
  }
}

// ================= 记录登录 =================
export async function recordLogin(params: {
  userId: string;
  ip: string;
  device: string;
  browser?: string;
  os?: string;
  location?: string;
  status?: "success" | "failed";
  message?: string;
}) {
  try {
    console.log("recordLogin - 开始执行:", params);
    const {
      userId,
      ip,
      device,
      browser,
      os,
      location,
      status = "success",
      message,
    } = params;

    // 记录登录日志
    console.log("recordLogin - 记录登录日志:", { userId, ip, device, browser, os, location, status, message });
    await prisma.loginLog.create({
      data: {
        userId,
        ip,
        device,
        browser,
        os,
        location,
        status,
        message,
      },
    });

    // 如果登录成功，更新或创建设备记录
    if (status === "success") {
      const deviceId = `${browser}-${os}-${ip}`
        .replace(/\s+/g, "-")
        .toLowerCase();
      console.log("recordLogin - 更新或创建设备记录:", { userId, deviceId, device, browser, os, ip, location });

      await prisma.loginDevice.upsert({
        where: {
          userId_deviceId: {
            userId,
            deviceId,
          },
        },
        update: {
          lastActive: new Date(),
          ip,
          location,
          isActive: true,
        },
        create: {
          userId,
          deviceId,
          deviceName: device,
          browser,
          os,
          ip,
          location,
          isActive: true,
        },
      });
    }

    console.log("recordLogin - 执行成功");
    return { success: true };
  } catch (error) {
    console.error("记录登录失败:", error);
    return { success: false };
  }
}

// ================= 检查账号注销条件 =================
export async function checkAccountDeletion() {
  try {
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(cookieStore.get("zhige_token")?.value);

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    // 并行查询所有数据
    const [user, posts, resources, purchases, favorites, downloadRecords] =
      await Promise.all([
        prisma.user.findUnique({
          where: { id: userId },
          include: { userProfile: true },
        }),
        prisma.post.count({ where: { userId } }),
        prisma.resource.count({ where: { userId } }),
        prisma.purchase.count({ where: { userId } }),
        prisma.favorite.count({ where: { userId } }),
        prisma.downloadRecord.count({ where: { userId } }),
      ]);

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    // 检查是否有余额
    const hasBalance = false; // 根据实际业务逻辑判断
    const hasPoints = (user.userProfile?.experience || 0) > 0;

    return {
      success: true,
      data: {
        hasPosts: posts > 0,
        postsCount: posts,
        hasResources: resources > 0,
        resourcesCount: resources,
        hasPurchases: purchases > 0,
        purchasesCount: purchases,
        hasFavorites: favorites > 0,
        favoritesCount: favorites,
        hasDownloadRecords: downloadRecords > 0,
        downloadRecordsCount: downloadRecords,
        hasBalance,
        hasPoints,
        points: user.userProfile?.experience || 0,
        canDelete: !hasBalance, // 有余额不能注销
        warnings: [
          posts > 0 ? `您有 ${posts} 篇帖子将被删除` : null,
          resources > 0 ? `您有 ${resources} 个资源将被删除` : null,
          hasPoints
            ? `您有 ${user.userProfile?.experience || 0} 经验值将被清零`
            : null,
          hasBalance ? "您有余额未提现，请先提现后再注销" : null,
        ].filter(Boolean),
      },
    };
  } catch (error) {
    console.error("检查账号注销条件失败:", error);
    return { success: false, message: "检查失败" };
  }
}

// ================= 切换双重验证 =================
export async function toggle2FA(enable: boolean) {
  try {
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(cookieStore.get("zhige_token")?.value);

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    // 更新用户资料中的双重验证状态
    await prisma.userProfile.update({
      where: { userId },
      data: {
        twoFAEnabled: enable,
        // 如果关闭，清除密钥
        twoFASecret: enable ? null : null,
      },
    });

    return {
      success: true,
      message: enable ? "双重验证已开启" : "双重验证已关闭",
      enabled: enable,
    };
  } catch (error) {
    console.error("切换双重验证失败:", error);
    return { success: false, message: "操作失败" };
  }
}

// ================= 获取安全评分详情 =================
export async function getSecurityScore() {
  try {
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(cookieStore.get("zhige_token")?.value);

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { userProfile: true },
    });

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    // 检查密码是否设置（通过用户是否存在判断）
    const hasPassword = !!user.password;

    // 检查手机绑定
    const hasPhone =
      !!user.userProfile?.phone && user.userProfile.phone.trim() !== "";

    // 检查邮箱绑定
    const hasEmail =
      !!user.userProfile?.email && user.userProfile.email.trim() !== "";

    // 检查双重验证（暂时从 userProfile 读取）
    const has2FA = user.userProfile?.twoFAEnabled === true;

    // 检查社交账号绑定
    const hasSocial = !!(
      user.userProfile?.wechatId ||
      user.userProfile?.qqId ||
      user.userProfile?.alipayId ||
      user.userProfile?.weiboId
    );

    // 检查登录设备数量（正常情况下1-3个设备）
    const devices = await prisma.loginDevice.count({
      where: { userId, isActive: true },
    });
    const hasNormalDevices = devices <= 3;

    const items = [
      {
        name: "登录密码",
        status: hasPassword,
        score: 25,
        desc: "设置强密码保护账号",
      },
      {
        name: "手机绑定",
        status: hasPhone,
        score: 20,
        desc: "绑定手机号可找回密码",
      },
      {
        name: "邮箱绑定",
        status: hasEmail,
        score: 15,
        desc: "绑定邮箱接收重要通知",
      },
      {
        name: "双重验证",
        status: has2FA,
        score: 20,
        desc: "登录时需要额外验证码",
      },
      {
        name: "社交账号",
        status: hasSocial,
        score: 10,
        desc: "绑定社交账号提升安全性",
      },
      {
        name: "设备管理",
        status: hasNormalDevices,
        score: 10,
        desc: "管理登录设备，及时踢出异常设备",
      },
    ];

    const totalScore = items.reduce(
      (acc, item) => acc + (item.status ? item.score : 0),
      0,
    );

    return {
      success: true,
      data: {
        score: totalScore,
        items,
        level: totalScore >= 80 ? "高" : totalScore >= 50 ? "中" : "低",
        maxScore: 100,
      },
    };
  } catch (error) {
    console.error("获取安全评分失败:", error);
    return { success: false, message: "获取安全评分失败" };
  }
}
