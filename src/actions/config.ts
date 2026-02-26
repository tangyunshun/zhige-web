"use server";

import { prisma } from "@/lib/prisma";

export async function getConfigData() {
  try {
    // 从数据库获取配置数据
    // 这里我们暂时返回硬编码数据，后续可以从数据库表中读取
    return {
      success: true,
      data: {
        industries: [
          "互联网 / AI",
          "金融 / 投资",
          "教育 / 科研",
          "文化 / 传媒",
          "自由职业",
          "其他行业",
        ],
        positions: [
          "创始人",
          "产品经理",
          "全栈开发者",
          "设计师",
          "运营",
          "学生",
        ],
        systemAvatars: [
          "https://api.dicebear.com/9.x/adventurer/svg?seed=Alexander&backgroundColor=b6e3f4",
          "https://api.dicebear.com/9.x/adventurer/svg?seed=Felix&backgroundColor=d1d4f9",
          "https://api.dicebear.com/9.x/adventurer/svg?seed=Lisa&backgroundColor=ffdfbf",
          "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Tiger",
          "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Cat",
          "https://api.dicebear.com/9.x/adventurer/svg?seed=Nolan&backgroundColor=c0aede",
          "https://api.dicebear.com/9.x/adventurer/svg?seed=Jessica&backgroundColor=fdcce5",
          "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Bear",
        ],
        levelRules: [
          {
            lv: 1,
            xp: 0,
            title: "知阁萌新",
            color: "text-slate-500",
            bg: "bg-slate-500",
            border: "border-slate-200",
            privileges: ["基础下载/上传", "每日签到 +5 XP"],
          },
          {
            lv: 2,
            xp: 500,
            title: "进阶学徒",
            color: "text-emerald-500",
            bg: "bg-emerald-500",
            border: "border-emerald-200",
            privileges: ["每日签到积分 +10%", "专属身份标识"],
          },
          {
            lv: 3,
            xp: 2000,
            title: "资深行家",
            color: "text-blue-500",
            bg: "bg-blue-500",
            border: "border-blue-200",
            privileges: ["提现手续费降至 3%", "优先审核通道"],
          },
          {
            lv: 4,
            xp: 8000,
            title: "领域专家",
            color: "text-purple-500",
            bg: "bg-purple-500",
            border: "border-purple-200",
            privileges: ["购买资源 9.5 折", "专属客服"],
          },
          {
            lv: 5,
            xp: 20000,
            title: "传奇宗师",
            color: "text-amber-500",
            bg: "bg-amber-500",
            border: "border-amber-200",
            privileges: ["提现手续费 1%", "全站流量扶持", "年度礼盒"],
          },
        ],
      },
    };
  } catch (error) {
    console.error("❌ 获取配置数据失败:", error);
    return { success: false, message: "获取配置数据异常" };
  }
}
