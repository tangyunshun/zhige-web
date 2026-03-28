"use server";

import { db } from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";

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

export async function getUserProfile() {
  try {
    // 从 cookies 获取用户 ID
    const cookieStore = await cookies();
    const cookieValue = cookieStore.get("zhige_token")?.value;

    // 解析 cookie 值（格式：userId:role）
    let userId = cookieValue;
    if (cookieValue && cookieValue.includes(":")) {
      userId = cookieValue.split(":")[0];
    }

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    // 强制从数据库中获取最新用户资料，不使用缓存
    let user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userProfile: true,
      },
    });

    // 打印原始数据
    console.log("原始用户数据:", user);

    // 如果用户不存在，返回错误
    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    // 获取用户角色（直接从 role 字段读取）
    const userRole = user.role;
    const userRoles = [userRole]; // 兼容旧代码格式

    // 如果用户存在但没有个人资料，创建一个默认的
    if (!user.userProfile) {
      // 检查用户角色，管理员直接设置为最高等级
      let defaultLevel = 1;
      let defaultExperience = 0;
      if (
        userRole === "ADMIN" ||
        userRole === "SUPER_ADMIN" ||
        userRole === "admin" ||
        userRole === "superadmin" ||
        userRole === "super_admin"
      ) {
        defaultLevel = 5;
        // 移除硬编码的经验值，使用默认值0
      }

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          userProfile: {
            create: {
              // 设置默认头像、等级和经验值，其他信息默认为空
              avatar:
                DEFAULT_AVATARS[
                  Math.floor(Math.random() * DEFAULT_AVATARS.length)
                ],
              level: defaultLevel,
              experience: defaultExperience,
            },
          },
        },
        include: { userProfile: true },
      });

      const normalizedRole = userRole.toLowerCase().replace("-", "_");

      const resultData = {
        ...updatedUser.userProfile,
        id: updatedUser.id,
        username: updatedUser.username,
        role: normalizedRole,
        roles: userRoles,
        deletionRequestedAt: updatedUser.userProfile?.deletionRequestedAt,
      };

      return { success: true, data: resultData };
    }

    // 检查并更新管理员和超级管理员的等级
    if (
      userRole === "ADMIN" ||
      userRole === "SUPER_ADMIN" ||
      userRole === "admin" ||
      userRole === "superadmin" ||
      userRole === "super_admin"
    ) {
      if (user.userProfile.level !== 5) {
        // 保持当前经验值不变，只更新等级
        await prisma.userProfile.update({
          where: { userId: userId },
          data: {
            level: 5,
            // 移除硬编码的经验值，使用当前经验值
          },
        });
        // 重新获取更新后的用户资料
        user = await prisma.user.findUnique({
          where: { id: userId },
          include: {
            userProfile: true,
          },
        });
      }
    }

    // 统一角色名称格式：转换为小写+下划线
    const normalizedRole = userRole.toLowerCase().replace("-", "_");

    const resultData = {
      ...(user?.userProfile || {}),
      id: user!.id,
      username: user!.username,
      role: normalizedRole,
      roles: userRoles,
      deletionRequestedAt: user?.userProfile?.deletionRequestedAt,
    };
    console.log("getUserProfile 返回数据:", resultData);
    console.log("getUserProfile 经验值:", resultData.experience);
    return {
      success: true,
      data: resultData,
    };
  } catch (error) {
    console.error("❌ 获取资料失败:", error);
    return { success: false, message: "获取数据异常" };
  }
}

export async function updateProfile(formData: FormData) {
  let rawData: any = {};
  let newExp = 0;
  let newLevel = 1;

  try {
    // 从 cookies 获取用户 ID
    const cookieStore = await cookies();
    const cookieValue = cookieStore.get("zhige_token")?.value;

    // 解析 cookie 值（格式：userId:role）
    let userId = cookieValue;
    if (cookieValue && cookieValue.includes(":")) {
      userId = cookieValue.split(":")[0];
    }

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    // 验证用户是否存在
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    console.log("使用当前登录用户ID:", userId);

    // 从FormData获取其他数据
    const nickname = (formData.get("nickname") as string) || null;
    const gender = Number(formData.get("gender")) || 0;
    const phone = (formData.get("phone") as string) || null;
    // 注意：Prisma schema 中使用的是 job 字段（映射到数据库的 industry 列）
    const job = (formData.get("industry") as string) || null;
    const position = (formData.get("position") as string) || null;
    const bio = (formData.get("bio") as string) || null;
    const tags = (formData.get("tags") as string) || null;
    let avatar = (formData.get("avatar") as string) || null;
    // 清理 avatar 字段中的额外反引号
    if (avatar) {
      avatar = avatar.replace(/`/g, "").trim();
    }
    const ageRange = (formData.get("ageRange") as string) || null;
    const location = (formData.get("location") as string) || null;
    const wechatId =
      formData.get("wechatId") === "bound" ? "wx_mock_id_123" : null;
    const alipayId =
      formData.get("alipayId") === "bound" ? "ali_mock_id_123" : null;
    const weiboId =
      formData.get("weiboId") === "bound" ? "wb_mock_id_123" : null;
    const qqId = formData.get("qqId") === "bound" ? "qq_mock_id_123" : null;

    console.log("获取的表单数据:", {
      nickname,
      gender,
      phone,
      job,
      position,
      bio,
      tags,
      avatar: avatar ? "有头像数据" : "无头像数据",
      ageRange,
      location,
      wechatId,
      alipayId,
      weiboId,
      qqId,
    });

    // 1. 构建表单数据
    rawData = {
      nickname,
      gender,
      phone,
      job,
      position,
      bio,
      tags,
      avatar,
      ageRange,
      location,
      wechatId,
      alipayId,
      weiboId,
      qqId,
    };

    // 3. 获取用户当前的经验值和等级
    const existingProfile = await prisma.userProfile.findUnique({
      where: { userId: userId },
      select: {
        experience: true,
        level: true,
        nickname: true,
        job: true,
        position: true,
        phone: true,
        bio: true,
        avatar: true,
        tags: true,
        wechatId: true,
        alipayId: true,
        weiboId: true,
        qqId: true,
      },
    });

    let currentExp = existingProfile?.experience || 0;
    let currentLevel = existingProfile?.level || 1;

    console.log("当前用户资料:", existingProfile);
    console.log("当前经验值:", currentExp);
    console.log("提交的表单数据:", rawData);

    // 检查是否需要补回经验值（如果有资料但经验值为0）
    // 只有当用户确实有历史资料（非首次保存）时才补回经验值
    let backfillExp = 0;
    if (existingProfile && currentExp === 0) {
      // 检查是否有实际的历史资料
      // 注意：
      // 1. 系统默认头像（来自dicebear.com）不算作实际资料
      // 2. 注册时自动填充的字段不算作实际资料（用户未主动填写）：
      //    - 手机号（phone）
      //    - 邮箱（email）
      //    - 职业（job）默认为"其他"
      //    - 职位（position）默认为"其他"
      //    - 昵称（如果是注册时自动填充的）
      //    - 简介（如果是注册时自动填充的）
      //    - 标签（如果是注册时自动填充的）
      //    - 社交账号（如果是注册时自动填充的）
      const isDefaultAvatar =
        existingProfile.avatar &&
        (existingProfile.avatar.includes("dicebear.com") ||
          existingProfile.avatar.includes("api.dicebear.com"));

      // 检查是否是用户主动填写的资料（排除注册时自动填充的默认值）
      const isUserFilledJob =
        existingProfile.job &&
        existingProfile.job.trim() &&
        existingProfile.job.trim() !== "其他";

      const isUserFilledPosition =
        existingProfile.position &&
        existingProfile.position.trim() &&
        existingProfile.position.trim() !== "其他";

      // 只有当用户主动填写了非默认值的资料时，才认为有历史资料
      // 排除所有可能是注册时自动填充的字段
      const hasExistingData =
        // 昵称：如果是注册时自动填充的，不算
        // (existingProfile.nickname && existingProfile.nickname.trim()) ||

        // 职业和职位：只有非"其他"才算
        isUserFilledJob ||
        isUserFilledPosition ||
        // 简介：如果是注册时自动填充的，不算
        // (existingProfile.bio && existingProfile.bio.trim()) ||

        // 标签：如果是注册时自动填充的，不算
        // (existingProfile.tags && existingProfile.tags.length > 0) ||

        // 头像：只有非默认头像才算
        (!isDefaultAvatar &&
          existingProfile.avatar &&
          existingProfile.avatar.length > 100) ||
        // 社交账号：如果是注册时自动填充的，不算
        // (existingProfile.wechatId && existingProfile.wechatId.trim()) ||
        // (existingProfile.alipayId && existingProfile.alipayId.trim()) ||
        // (existingProfile.weiboId && existingProfile.weiboId.trim()) ||
        // (existingProfile.qqId && existingProfile.qqId.trim());
        false; // 暂时禁用补回经验值逻辑，避免误计算

      // 注意：phone、email、job（默认"其他"）、position（默认"其他"）不参与hasExistingData的判断
      // 因为它们可能是注册时自动填充的，无法确定用户是否主动填写

      if (hasExistingData) {
        console.log("检测到需要补回经验值，重新计算现有资料...");
        console.log("existingProfile详情:", {
          nickname: existingProfile.nickname,
          job: existingProfile.job,
          position: existingProfile.position,
          phone: existingProfile.phone,
          bio: existingProfile.bio,
          tags: existingProfile.tags,
          avatar: existingProfile.avatar
            ? existingProfile.avatar.substring(0, 50) + "..."
            : null,
          wechatId: existingProfile.wechatId,
          alipayId: existingProfile.alipayId,
          weiboId: existingProfile.weiboId,
          qqId: existingProfile.qqId,
          isDefaultAvatar: isDefaultAvatar,
        });
        // 暂时禁用补回经验值计算，避免误计算
        // if (existingProfile.nickname && existingProfile.nickname.trim())
        //   backfillExp += 50;
        // // 注意：job和position不参与补回经验值的计算
        // // 因为它们可能是注册时自动填充的默认值"其他"
        // // 只有当用户主动修改过（不是"其他"）时才计算
        // // 这里使用前面已经计算好的isUserFilledJob和isUserFilledPosition变量
        // if (isUserFilledJob) backfillExp += 100;
        // if (isUserFilledPosition) backfillExp += 50;
        // // 注意：phone和email不参与补回经验值的计算
        // // 因为它们可能是注册时自动填充的，无法确定用户是否主动填写
        // // 只有当用户填写了其他资料项时，才认为phone是用户主动填写的
        // // 这里不计算phone的经验值，避免误补回
        // if (existingProfile.bio && existingProfile.bio.trim()) backfillExp += 100;
        // if (existingProfile.tags && existingProfile.tags.length > 0)
        //   backfillExp += 50;
        // // 头像经验值：只有当不是系统默认头像时才计算
        // // 使用前面已经计算好的isDefaultAvatar变量
        // if (!isDefaultAvatar && existingProfile.avatar && existingProfile.avatar.length > 100) {
        //   backfillExp += 200;
        // }
        // if (existingProfile.wechatId && existingProfile.wechatId.trim()) backfillExp += 150;
        // if (existingProfile.alipayId && existingProfile.alipayId.trim()) backfillExp += 100;
        // if (existingProfile.weiboId && existingProfile.weiboId.trim()) backfillExp += 100;
        // if (existingProfile.qqId && existingProfile.qqId.trim()) backfillExp += 100;
        console.log("需要补回的经验值:", backfillExp);
      }
    }

    // 2. 计算经验值增量 (详细的游戏化逻辑)
    let expIncrease = 0;
    if (
      rawData.nickname &&
      rawData.nickname.trim() &&
      (!existingProfile || !existingProfile.nickname)
    )
      expIncrease += 50;
    // 注意：job和position的经验值计算需要排除默认值"其他"
    // 因为"其他"可能是注册时自动填充的，用户未主动选择
    if (
      rawData.job &&
      rawData.job.trim() &&
      rawData.job.trim() !== "其他" &&
      (!existingProfile ||
        !existingProfile.job ||
        existingProfile.job.trim() === "其他")
    )
      expIncrease += 100;
    if (
      rawData.position &&
      rawData.position.trim() &&
      rawData.position.trim() !== "其他" &&
      (!existingProfile ||
        !existingProfile.position ||
        existingProfile.position.trim() === "其他")
    )
      expIncrease += 50;
    if (
      rawData.phone &&
      rawData.phone.trim() &&
      (!existingProfile || !existingProfile.phone)
    )
      expIncrease += 50;
    if (
      rawData.bio &&
      rawData.bio.trim() &&
      (!existingProfile || !existingProfile.bio)
    )
      expIncrease += 100;
    if (
      rawData.tags &&
      rawData.tags.length > 0 &&
      (!existingProfile || !existingProfile.tags)
    )
      expIncrease += 50;
    if (
      rawData.wechatId &&
      rawData.wechatId.trim() &&
      (!existingProfile || !existingProfile.wechatId)
    )
      expIncrease += 150;
    if (
      rawData.alipayId &&
      rawData.alipayId.trim() &&
      (!existingProfile || !existingProfile.alipayId)
    )
      expIncrease += 100;
    if (
      rawData.weiboId &&
      rawData.weiboId.trim() &&
      (!existingProfile || !existingProfile.weiboId)
    )
      expIncrease += 100;
    if (
      rawData.qqId &&
      rawData.qqId.trim() &&
      (!existingProfile || !existingProfile.qqId)
    )
      expIncrease += 100;

    // 头像经验值计算规则：
    // 1. 从默认头像换为自定义头像：+200
    // 2. 从自定义头像换回默认头像：-200
    // 3. 自定义头像之间互相更换：0
    // 4. 默认头像之间互相更换：0
    let avatarExp = 0;
    if (rawData.avatar) {
      // 检查新头像是否是系统默认头像
      const isNewAvatarDefault =
        rawData.avatar.includes("dicebear.com") ||
        rawData.avatar.includes("api.dicebear.com");

      // 检查旧头像是否是系统默认头像
      const isOldAvatarDefault =
        existingProfile?.avatar &&
        (existingProfile.avatar.includes("dicebear.com") ||
          existingProfile.avatar.includes("api.dicebear.com"));

      // 情况1：从默认头像换为自定义头像 -> +200
      if (isOldAvatarDefault && !isNewAvatarDefault) {
        avatarExp = 200;
      }
      // 情况2：从自定义头像换回默认头像 -> -200
      else if (!isOldAvatarDefault && isNewAvatarDefault) {
        avatarExp = -200;
      }
      // 情况3：自定义头像之间互相更换 -> 0
      else if (!isOldAvatarDefault && !isNewAvatarDefault) {
        avatarExp = 0;
      }
      // 情况4：默认头像之间互相更换 -> 0
      else if (isOldAvatarDefault && isNewAvatarDefault) {
        avatarExp = 0;
      }
    }
    expIncrease += avatarExp;

    // 检查是否有信息被删除，导致经验值减少
    // 只有当用户之前有该信息，现在删除了，才计算经验值减少
    // 注意：头像不能删除，用户始终有头像，所以不处理头像删除的情况
    // 注意：job和position的默认值"其他"不算作用户主动填写的信息，删除时不扣除经验值
    let expDecrease = 0;
    if (existingProfile) {
      // 昵称
      if (
        (!rawData.nickname || !rawData.nickname.trim()) &&
        existingProfile.nickname &&
        existingProfile.nickname.trim()
      )
        expDecrease += 50;
      // 职业
      // 只有当旧值不是"其他"（默认值）时才扣除经验值
      if (
        (!rawData.job || !rawData.job.trim()) &&
        existingProfile.job &&
        existingProfile.job.trim() &&
        existingProfile.job.trim() !== "其他"
      )
        expDecrease += 100;
      // 职位
      // 只有当旧值不是"其他"（默认值）时才扣除经验值
      if (
        (!rawData.position || !rawData.position.trim()) &&
        existingProfile.position &&
        existingProfile.position.trim() &&
        existingProfile.position.trim() !== "其他"
      )
        expDecrease += 50;
      // 手机号
      if (
        (!rawData.phone || !rawData.phone.trim()) &&
        existingProfile.phone &&
        existingProfile.phone.trim()
      )
        expDecrease += 50;
      // 简介
      if (
        (!rawData.bio || !rawData.bio.trim()) &&
        existingProfile.bio &&
        existingProfile.bio.trim()
      )
        expDecrease += 100;
      // 标签
      if (
        (!rawData.tags || rawData.tags.length === 0) &&
        existingProfile.tags &&
        existingProfile.tags.length > 0
      )
        expDecrease += 50;
      // 社交账号
      if (
        (!rawData.wechatId || !rawData.wechatId.trim()) &&
        existingProfile.wechatId &&
        existingProfile.wechatId.trim()
      )
        expDecrease += 150;
      if (
        (!rawData.alipayId || !rawData.alipayId.trim()) &&
        existingProfile.alipayId &&
        existingProfile.alipayId.trim()
      )
        expDecrease += 100;
      if (
        (!rawData.weiboId || !rawData.weiboId.trim()) &&
        existingProfile.weiboId &&
        existingProfile.weiboId.trim()
      )
        expDecrease += 100;
      if (
        (!rawData.qqId || !rawData.qqId.trim()) &&
        existingProfile.qqId &&
        existingProfile.qqId.trim()
      )
        expDecrease += 100;
    }

    // 计算最终经验值：当前经验值 + 补回的经验值 + 新增经验值 - 减少的经验值
    newExp = currentExp + backfillExp + expIncrease - expDecrease;
    // 确保经验值不会小于0
    newExp = Math.max(newExp, 0);

    console.log("补回的经验值:", backfillExp);
    console.log("经验值增加:", expIncrease);
    console.log("经验值减少:", expDecrease);
    console.log("最终经验值:", newExp);

    // 4. 计算等级 - 所有用户都按照普通用户的等级规则升级
    newLevel = 1;
    if (newExp >= 20000)
      newLevel = 5; // 传奇宗师
    else if (newExp >= 8000)
      newLevel = 4; // 领域专家
    else if (newExp >= 2000)
      newLevel = 3; // 资深行家
    else if (newExp >= 500)
      newLevel = 2; // 进阶学徒
    else newLevel = 1; // 知阁萌新

    // 3. 真实写入数据库
    await prisma.userProfile.upsert({
      where: { userId: userId },
      update: {
        nickname: rawData.nickname,
        gender: rawData.gender,
        phone: rawData.phone,
        job: rawData.job,
        position: rawData.position,
        bio: rawData.bio,
        tags: rawData.tags,
        avatar: rawData.avatar,
        ageRange: rawData.ageRange,
        location: rawData.location,
        wechatId: rawData.wechatId,
        alipayId: rawData.alipayId,
        weiboId: rawData.weiboId,
        qqId: rawData.qqId,
        experience: newExp,
        level: newLevel,
      },
      create: {
        id: randomUUID(),
        userId: userId,
        nickname: rawData.nickname,
        gender: rawData.gender,
        phone: rawData.phone,
        job: rawData.job,
        position: rawData.position,
        bio: rawData.bio,
        tags: rawData.tags,
        avatar: rawData.avatar,
        ageRange: rawData.ageRange,
        location: rawData.location,
        wechatId: rawData.wechatId,
        alipayId: rawData.alipayId,
        weiboId: rawData.weiboId,
        qqId: rawData.qqId,
        experience: newExp,
        level: newLevel,
      },
    });

    // 4. 刷新页面数据
    revalidatePath("/dashboard/settings");
    revalidatePath("/profile");

    // 5. 返回最新的用户资料
    let message = `保存成功！当前经验值 ${newExp}，等级 Lv.${newLevel}`;
    if (backfillExp > 0 && expIncrease > 0 && expDecrease > 0) {
      message = `保存成功！补回 ${backfillExp} 经验值，新增 ${expIncrease} 经验值，删除信息减少 ${expDecrease}，当前经验值 ${newExp}，等级 Lv.${newLevel}`;
    } else if (backfillExp > 0 && expIncrease > 0) {
      message = `保存成功！补回 ${backfillExp} 经验值，获得 ${expIncrease} 经验值，当前经验值 ${newExp}，等级 Lv.${newLevel}`;
    } else if (backfillExp > 0 && expDecrease > 0) {
      message = `保存成功！补回 ${backfillExp} 经验值，删除信息减少 ${expDecrease}，当前经验值 ${newExp}，等级 Lv.${newLevel}`;
    } else if (backfillExp > 0) {
      message = `保存成功！补回 ${backfillExp} 经验值，当前经验值 ${newExp}，等级 Lv.${newLevel}`;
    } else if (expIncrease > 0 && expDecrease > 0) {
      message = `保存成功！新增经验值 ${expIncrease}，删除信息减少 ${expDecrease}，当前经验值 ${newExp}，等级 Lv.${newLevel}`;
    } else if (expIncrease > 0) {
      message = `保存成功！获得 ${expIncrease} 经验值，当前经验值 ${newExp}，等级 Lv.${newLevel}`;
    } else if (expDecrease > 0) {
      message = `保存成功！由于删除了部分信息，经验值减少了 ${expDecrease}，当前经验值 ${newExp}，等级 Lv.${newLevel}`;
    }

    return {
      success: true,
      message: message,
      data: {
        experience: newExp,
        level: newLevel,
        expDecrease: expDecrease,
      },
    };
  } catch (error) {
    console.error("❌ 更新资料失败:", error);
    console.error("提交的数据:", rawData);
    console.error("计算的经验值:", newExp);
    console.error("计算的等级:", newLevel);

    // 更详细的错误处理
    if (error instanceof Error) {
      console.error("错误详情:", error.message);
      console.error("错误堆栈:", error.stack);

      // 根据错误类型返回更具体的错误信息
      if (
        error.message.includes("connection") ||
        error.message.includes("connect")
      ) {
        return {
          success: false,
          message: "保存失败，数据库连接异常，请检查数据库服务是否正常运行",
        };
      } else if (
        error.message.includes("length") ||
        error.message.includes("size")
      ) {
        return {
          success: false,
          message: "保存失败，数据过长，请尝试上传更小的头像图片",
        };
      } else if (
        error.message.includes("column") ||
        error.message.includes("field")
      ) {
        return {
          success: false,
          message: `保存失败，数据库字段错误: ${error.message}`,
        };
      } else if (
        error.message.includes("unique") ||
        error.message.includes("duplicate")
      ) {
        return {
          success: false,
          message: "保存失败，数据重复，请检查手机号或邮箱是否已被使用",
        };
      } else {
        // 返回具体的错误信息
        return {
          success: false,
          message: `保存失败: ${error.message}`,
        };
      }
    }

    return { success: false, message: "保存失败，请稍后再试" };
  }
}

// 完善用户信息
interface OnboardingData {
  job: string;
  bio: string;
}

export async function completeOnboarding(data: OnboardingData) {
  try {
    // 从 cookies 获取用户 ID
    const cookieStore = await cookies();
    const cookieValue = cookieStore.get("zhige_token")?.value;

    // 解析 cookie 值（格式：userId:role）
    let userId = cookieValue;
    if (cookieValue && cookieValue.includes(":")) {
      userId = cookieValue.split(":")[0];
    }

    if (!userId) {
      // 如果没有用户 ID，尝试从数据库中获取最新注册的用户
      const latestUser = await prisma.user.findFirst({
        orderBy: { createdAt: "desc" },
        select: { id: true },
      });

      if (!latestUser) {
        return { success: false, message: "用户未登录" };
      }

      userId = latestUser.id;
      console.log("完善信息 - 使用最新注册用户ID:", userId);
    }

    // 验证用户是否存在
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    console.log("完善信息 - 使用用户ID:", userId);
    console.log("完善信息 - 数据:", data);

    // 映射职业到行业和职位
    // 注意：Prisma schema 中使用的是 job 字段（映射到数据库的 industry 列）
    let job = "";
    let position = "";

    switch (data.job) {
      case "developer":
        job = "互联网/AI";
        position = "程序员";
        break;
      case "designer":
        job = "互联网/AI";
        position = "设计师";
        break;
      case "product":
        job = "互联网/AI";
        position = "产品经理";
        break;
      case "student":
        job = "教育";
        position = "学生";
        break;
      default:
        job = "其他";
        position = "其他";
    }

    // 计算经验值
    let newExp = 0;
    if (data.job) newExp += 20;
    if (data.bio) newExp += 30;

    // 获取用户当前的经验值
    const existingProfile = await prisma.userProfile.findUnique({
      where: { userId: userId },
      select: { experience: true },
    });

    const currentExp = existingProfile?.experience || 0;
    newExp = currentExp + newExp;

    // 计算等级
    let newLevel = 1;
    if (newExp >= 20000)
      newLevel = 5; // 传奇宗师
    else if (newExp >= 8000)
      newLevel = 4; // 领域专家
    else if (newExp >= 2000)
      newLevel = 3; // 资深行家
    else if (newExp >= 500)
      newLevel = 2; // 进阶学徒
    else newLevel = 1; // 知阁萌新

    // 更新用户资料
    await prisma.userProfile.upsert({
      where: { userId: userId },
      update: {
        job,
        position,
        bio: data.bio,
        experience: newExp,
        level: newLevel,
      },
      create: {
        id: randomUUID(),
        userId: userId,
        job,
        position,
        bio: data.bio,
        experience: newExp,
        level: newLevel,
      },
    });

    console.log("完善信息 - 成功");
    return {
      success: true,
      message: `资料提交成功！获得 ${newExp - currentExp} 积分奖励`,
      data: {
        experience: newExp,
        level: newLevel,
      },
    };
  } catch (error: any) {
    console.error("❌ 完善信息失败:", error);
    console.error("错误类型:", typeof error);
    console.error("错误消息:", error?.message);
    console.error("错误堆栈:", error?.stack);

    if (error?.message?.includes("Cannot read properties of undefined")) {
      return { success: false, message: "数据库连接失败，请检查配置" };
    }

    return { success: false, message: "完善信息失败，请稍后再试" };
  }
}

// 获取所有用户列表
export async function getUsers() {
  try {
    // 从数据库获取所有用户，包括用户资料
    const users = await prisma.user.findMany({
      include: {
        userProfile: true,
        posts: true,
        resources: true,
        userRoles: {
          include: { role: true },
        },
      },
    });

    // 转换数据格式
    const formattedUsers = users.map((user) => {
      // 从userRoles获取角色
      let userRole = "user";
      if (user.userRoles && user.userRoles.length > 0) {
        const roleIds = user.userRoles.map((ur) => ur.role.roleId);
        if (roleIds.includes("super_admin")) userRole = "super_admin";
        else if (roleIds.includes("admin")) userRole = "admin";
      }

      return {
        id: user.id,
        nickname: user.userProfile?.nickname || "未设置昵称",
        email: user.userProfile?.email || "未设置邮箱",
        phone: user.userProfile?.phone,
        role: userRole.toLowerCase().replace("-", "_"),
        status: "active" as string,
        avatar:
          user.userProfile?.avatar ||
          "https://api.dicebear.com/9.x/avataaars/svg?seed=default",
        createdAt: user.createdAt.toISOString().split("T")[0],
        lastLoginAt: user.userProfile?.updatedAt
          ? user.userProfile.updatedAt.toISOString().replace("T", " ")
          : undefined,
        contentCount: user.posts.length + user.resources.length,
        experience: user.userProfile?.experience || 0,
        points: user.userProfile?.points || 0,
        ageRange: user.userProfile?.ageRange,
        location: user.userProfile?.location,
      };
    });

    return { success: true, data: formattedUsers };
  } catch (error) {
    console.error("❌ 获取用户列表失败:", error);
    return { success: false, message: "获取用户列表失败" };
  }
}

// 获取内容列表
export async function getContents() {
  try {
    // 从数据库获取所有内容（帖子和资源）
    const [posts, resources] = await Promise.all([
      prisma.post.findMany({
        include: {
          user: {
            include: {
              userProfile: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.resource.findMany({
        include: {
          user: {
            include: {
              userProfile: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
    ]);

    // 转换帖子数据
    const postContents = posts.map((post) => ({
      id: `post-${post.id}`,
      title: post.title,
      type: "post" as const,
      status: "published" as const,
      summary: post.content?.substring(0, 100) + "..." || "无内容",
      views: post.views,
      likes: post.likes,
      comments: 0, // 数据库中没有评论字段
      createdAt: post.createdAt.toISOString().split("T")[0],
      updatedAt: post.createdAt.toISOString().split("T")[0],
      category: post.type,
      author: {
        name: post.authorName,
        avatar:
          post.user?.userProfile?.avatar ||
          "https://api.dicebear.com/9.x/avataaars/svg?seed=default",
      },
    }));

    // 转换资源数据
    const resourceContents = resources.map((resource) => ({
      id: `resource-${resource.id}`,
      title: resource.title,
      type: "resource" as const,
      status: "published" as const,
      summary: resource.description?.substring(0, 100) + "..." || "无描述",
      views: resource.views,
      likes: 0, // 数据库中没有点赞字段
      comments: 0, // 数据库中没有评论字段
      createdAt: resource.createdAt.toISOString().split("T")[0],
      updatedAt: resource.createdAt.toISOString().split("T")[0],
      category: resource.fileType,
      author: {
        name: resource.authorName,
        avatar:
          resource.user?.userProfile?.avatar ||
          "https://api.dicebear.com/9.x/avataaars/svg?seed=default",
      },
    }));

    // 合并并返回所有内容
    const allContents = [...postContents, ...resourceContents].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    return { success: true, data: allContents };
  } catch (error) {
    console.error("❌ 获取内容列表失败:", error);
    return { success: false, message: "获取内容列表失败" };
  }
}

// 删除内容
export async function deleteContent(contentId: string) {
  try {
    // 解析内容ID，格式为 post-${id} 或 resource-${id}
    let type: string;
    let id: number;

    if (contentId.startsWith("post-")) {
      type = "post";
      const idStr = contentId.substring("post-".length);
      id = parseInt(idStr);
    } else if (contentId.startsWith("resource-")) {
      type = "resource";
      const idStr = contentId.substring("resource-".length);
      id = parseInt(idStr);
    } else {
      return { success: false, message: "无效的内容ID格式" };
    }

    if (isNaN(id)) {
      return { success: false, message: "无效的内容ID" };
    }

    console.log("删除内容:", { type, id, contentId });

    // 检查内容是否存在
    let exists = false;
    if (type === "post") {
      const post = await prisma.post.findUnique({ where: { id: id } });
      exists = !!post;
      console.log("帖子是否存在:", exists, post);
    } else if (type === "resource") {
      const resource = await prisma.resource.findUnique({ where: { id: id } });
      exists = !!resource;
      console.log("资源是否存在:", exists, resource);
    }

    if (!exists) {
      return { success: false, message: `内容不存在: ${type}-${id}` };
    }

    if (type === "post") {
      // 删除帖子
      await prisma.post.delete({
        where: { id: id },
      });
      console.log("帖子删除成功:", id);
    } else if (type === "resource") {
      // 删除资源
      await prisma.resource.delete({
        where: { id: id },
      });
      console.log("资源删除成功:", id);
    } else {
      return { success: false, message: "未知的内容类型" };
    }

    return { success: true, message: "删除成功" };
  } catch (error) {
    console.error("❌ 删除内容失败:", error);
    if (error instanceof Error) {
      console.error("错误详情:", error.message);
      console.error("错误堆栈:", error.stack);
      return { success: false, message: `删除失败: ${error.message}` };
    }
    return { success: false, message: "删除内容失败" };
  }
}

// 获取财务数据
export async function getFinanceData() {
  try {
    // 从 cookies 获取用户 ID
    const cookieStore = await cookies();
    const userId = cookieStore.get("zhige_token")?.value;

    if (!userId) {
      return { success: false, message: "用户未登录" };
    }

    // 获取用户信息
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userProfile: true,
        assetRecords: true,
        purchases: true,
        resources: true,
      },
    });

    if (!user) {
      return { success: false, message: "用户不存在" };
    }

    // 计算财务数据
    const balance = user.userProfile?.points || 0;
    const revenue = balance / 10; // 假设 10 积分 = 1 元
    const frozen = 0; // 数据库中没有冻结金额字段
    const monthIncome = 0; // 简化处理
    const monthExpense = 0; // 简化处理

    // 生成交易记录
    const transactions = [];

    // 添加购买记录
    for (const purchase of user.purchases) {
      transactions.push({
        id: `P-${purchase.id}`,
        title: "购买资源消费",
        resourceName: "未知资源",
        resourceType: "未知类型",
        resourceSize: "未知大小",
        resourceAuthor: "未知作者",
        resourceCover: `https://api.dicebear.com/9.x/shapes/svg?seed=${purchase.id}`,
        type: "EXPENSE" as const,
        amount: -purchase.cost,
        moneyEquivalent: -purchase.cost / 10,
        date: purchase.createdAt.toISOString().replace("T", " "),
        status: "SUCCESS" as const,
        method: "余额支付",
        account: "当前账户",
      });
    }

    // 添加资源售出收益
    for (const resource of user.resources) {
      if (resource.purchases > 0) {
        transactions.push({
          id: `S-${resource.id}`,
          title: "资源售出收益",
          resourceName: resource.title,
          resourceType: resource.fileType,
          resourceSize: resource.fileSize,
          resourceAuthor: resource.authorName,
          resourceCover: `https://api.dicebear.com/9.x/shapes/svg?seed=${resource.id}`,
          type: "INCOME" as const,
          amount: resource.purchases * 10, // 假设每个购买获得 10 积分
          moneyEquivalent: resource.purchases * 1, // 10 积分 = 1 元
          date: resource.createdAt.toISOString().replace("T", " "),
          status: "SUCCESS" as const,
          method: "系统结算",
          account: "余额账户",
        });
      }
    }

    // 添加资产记录
    for (const record of user.assetRecords) {
      transactions.push({
        id: `A-${record.id}`,
        title: record.actionName,
        type: record.tradeType as any,
        amount: parseInt(record.amountDisplay) || 0,
        moneyEquivalent: (parseInt(record.amountDisplay) || 0) / 10,
        date: record.createdAt.toISOString().replace("T", " "),
        status: "SUCCESS" as const,
        method: "系统操作",
        account: "余额账户",
      });
    }

    // 按时间排序
    transactions.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    return {
      success: true,
      data: {
        balance,
        revenue,
        frozen,
        monthIncome,
        monthExpense,
        user: {
          nickname: user.userProfile?.nickname || "用户",
          avatar:
            user.userProfile?.avatar ||
            "https://api.dicebear.com/9.x/adventurer/svg?seed=default",
        },
        bindings: {
          alipay: user.userProfile?.alipayId ? "138****8888" : "",
          wechat: user.userProfile?.wechatId ? "wxid_888888" : "",
        },
        list: transactions,
      },
    };
  } catch (error) {
    console.error("❌ 获取财务数据失败:", error);
    return { success: false, message: "获取财务数据失败" };
  }
}
