"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  Award,
  HelpCircle,
  ChevronRight,
  Settings,
  Bell,
  Eye,
  Palette,
  Globe,
} from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();

  // 检查用户是否已登录
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // 从 API 获取用户信息
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            // 用户已登录，继续显示页面
            return;
          }
        }
        // 用户未登录，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/profile/settings");
        window.location.href = homeUrl.toString();
      } catch (error) {
        console.error("获取用户信息失败:", error);
        // 发生错误，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/profile/settings");
        window.location.href = homeUrl.toString();
      }
    };

    checkAuth();
  }, []);

  const menuItems = [
    {
      title: "账号安全",
      icon: Shield,
      description: "修改密码、绑定手机/邮箱、查看登录记录",
      path: "/profile/security",
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "通知设置",
      icon: Bell,
      description: "管理消息推送、邮件通知、站内信提醒",
      path: "/profile/settings/notifications",
      color: "bg-amber-100 text-amber-600",
    },
    {
      title: "隐私设置",
      icon: Eye,
      description: "控制个人资料可见性、搜索权限、数据分享",
      path: "/profile/settings/privacy",
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "主题设置",
      icon: Palette,
      description: "切换浅色/深色模式、自定义界面主题",
      path: "/profile/settings/theme",
      color: "bg-rose-100 text-rose-600",
    },
    {
      title: "语言设置",
      icon: Globe,
      description: "选择界面显示语言、地区格式",
      path: "/profile/settings/language",
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "创作者身份",
      icon: Award,
      description: "申请成为创作者、管理创作者状态",
      path: "/profile/settings/creator",
      color: "bg-indigo-100 text-indigo-600",
    },
    {
      title: "帮助与反馈",
      icon: HelpCircle,
      description: "常见问题、联系客服、使用指南",
      path: "/profile/settings/help",
      color: "bg-cyan-100 text-cyan-600",
    },
  ];

  return (
    <div className="animate-fade-in-up space-y-4">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-4 text-white shadow-md">
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.back()}
              className="rounded-full p-1 transition hover:bg-white/10"
              aria-label="返回工作台"
            >
              <ChevronRight className="h-4 w-4 rotate-180 text-white" />
            </button>
            <div>
              <h1 className="text-lg font-bold">个人设置</h1>
              <p className="mt-0.5 text-xs text-indigo-100">
                管理您的账号偏好和安全设置
              </p>
            </div>
          </div>
          <Settings className="h-8 w-8 text-white/20" />
        </div>
      </div>

      {/* 设置菜单 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="divide-y divide-slate-100">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                onClick={() => router.push(item.path)}
                className="group relative flex w-full items-center justify-between border-b border-slate-100 p-4 transition-all duration-300 hover:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${item.color} flex-shrink-0 transition-transform duration-300 group-hover:scale-110`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <h3 className="font-medium text-slate-800 transition-colors duration-300 group-hover:text-indigo-600">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 transition-colors duration-300 group-hover:text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </div>
                <div className="flex-shrink-0 transition-transform duration-300 group-hover:translate-x-1">
                  <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-500" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 底部信息 */}
      <div className="mt-6 text-center text-xs text-slate-400">
        <p>© 2026 知阁科技 保留所有权利</p>
      </div>
    </div>
  );
}
