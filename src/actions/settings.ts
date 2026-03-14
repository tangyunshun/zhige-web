"use server";

import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import bcrypt from "bcrypt";
import { revalidatePath } from "next/cache";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

// 辅助函数：获取用户角色
async function getUserRole(userId: string): Promise<string> {
  const userRoles = await prisma.userRole.findMany({
    where: { userId },
    include: { role: true },
  });

  if (userRoles.length === 0) return "user";

  const roleIds = userRoles.map((ur) => ur.role.roleId);
  if (roleIds.includes("super_admin")) return "super_admin";
  if (roleIds.includes("admin")) return "admin";
  return "user";
}

// 获取安全设置
export async function getSecuritySettings() {
  try {
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    const userProfile = await prisma.userProfile.findUnique({
      where: { userId },
      select: {
        twoFAEnabled: true,
        email: true,
        phone: true,
        wechatId: true,
        qqId: true,
        alipayId: true,
        weiboId: true,
      },
    });

    if (!userProfile) {
      return { success: false, message: "用户资料不存在" };
    }

    // 检查社交账号绑定
    const hasSocial = !!(
      userProfile.wechatId ||
      userProfile.qqId ||
      userProfile.alipayId ||
      userProfile.weiboId
    );

    return {
      success: true,
      data: {
        loginAlert: true, // 默认开启
        twoFactor: userProfile.twoFAEnabled,
        sessionManagement: true, // 默认开启
        hasPhone: !!userProfile.phone,
        hasEmail: !!userProfile.email,
        hasSocial,
      },
    };
  } catch (error) {
    console.error("获取安全设置失败:", error);
    return { success: false, message: "获取安全设置失败" };
  }
}

// 保存安全设置
export async function saveSecuritySettings(settings: {
  loginAlert: boolean;
  twoFactor: boolean;
  sessionManagement: boolean;
}) {
  try {
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    await prisma.userProfile.update({
      where: { userId },
      data: {
        twoFAEnabled: settings.twoFactor,
      },
    });

    return {
      success: true,
      message: "安全设置已保存",
    };
  } catch (error) {
    console.error("保存安全设置失败:", error);
    return { success: false, message: "保存安全设置失败" };
  }
}

// 修改密码
export async function updatePassword(oldPass: string, newPass: string) {
  try {
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    if (newPass.length < 6) {
      return { success: false, message: "新密码至少需要6个字符" };
    }

    // 获取用户信息
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { password: true },
    });

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    // 验证旧密码
    const isPasswordValid = await bcrypt.compare(oldPass, user.password);
    if (!isPasswordValid) {
      return { success: false, message: "当前密码错误" };
    }

    // 加密新密码
    const hashedPassword = await bcrypt.hash(newPass, 10);

    // 更新密码
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return { success: true, message: "密码修改成功" };
  } catch (error) {
    console.error("修改密码失败:", error);
    return { success: false, message: "修改密码失败" };
  }
}

// 检查账号注销条件
export async function checkAccountDeletion() {
  try {
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    // 检查用户角色
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userProfile: true,
        posts: true,
        resources: true,
        purchases: true,
        favorites: true,
        downloadRecords: true,
      },
    });

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    // 获取用户角色
    const userRole = await getUserRole(userId);

    // 管理员不能注销账号
    if (userRole === "admin" || userRole === "super_admin") {
      return { success: false, message: "管理员账号不能注销" };
    }

    // 检查是否有余额
    const hasBalance = false; // 根据实际业务逻辑判断
    const hasPoints = (user.userProfile?.points || 0) > 0;

    return {
      success: true,
      data: {
        hasPosts: user.posts.length > 0,
        postsCount: user.posts.length,
        hasResources: user.resources.length > 0,
        resourcesCount: user.resources.length,
        hasPurchases: user.purchases.length > 0,
        purchasesCount: user.purchases.length,
        hasFavorites: user.favorites.length > 0,
        favoritesCount: user.favorites.length,
        hasDownloadRecords: user.downloadRecords.length > 0,
        downloadRecordsCount: user.downloadRecords.length,
        hasBalance,
        hasPoints,
        points: user.userProfile?.points || 0,
        canDelete: !hasBalance,
        warnings: [
          user.posts.length > 0
            ? `您有 ${user.posts.length} 篇帖子将被删除`
            : null,
          user.resources.length > 0
            ? `您有 ${user.resources.length} 个资源将被删除`
            : null,
          hasPoints
            ? `您有 ${user.userProfile?.points || 0} 积分将被清零`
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

// 账号注销
export async function deleteAccount(verificationCode: string) {
  try {
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    // 检查用户角色
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    // 获取用户角色
    const userRole = await getUserRole(userId);

    // 管理员不能注销账号
    if (userRole === "admin" || userRole === "super_admin") {
      return { success: false, message: "管理员账号不能注销" };
    }

    // 这里可以添加验证码验证逻辑
    // 暂时跳过验证码验证

    // 标记账号为待删除状态（7天后自动删除）
    const deletionDate = new Date();
    deletionDate.setDate(deletionDate.getDate() + 7);

    await prisma.userProfile.update({
      where: { userId },
      data: {
        deletionRequestedAt: new Date(),
        deletionScheduledAt: deletionDate,
      },
    });

    // 清除用户登录状态
    cookieStore.delete("zhige_token");

    return {
      success: true,
      message: "账号注销申请已提交，7天内可撤销",
    };
  } catch (error) {
    console.error("注销账号失败:", error);
    return { success: false, message: "注销账号失败" };
  }
}

// 撤销账号注销
export async function cancelAccountDeletion() {
  try {
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    await prisma.userProfile.update({
      where: { userId },
      data: {
        deletionRequestedAt: null,
        deletionScheduledAt: null,
      },
    });

    return {
      success: true,
      message: "账号注销已撤销",
    };
  } catch (error) {
    console.error("撤销账号注销失败:", error);
    return { success: false, message: "撤销失败" };
  }
}
