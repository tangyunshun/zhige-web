"use client";

import { useEffect } from "react";

export default function Page() {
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
        homeUrl.searchParams.set("redirect", "/profile/articles");
        window.location.href = homeUrl.toString();
      } catch (error) {
        console.error("获取用户信息失败:", error);
        // 发生错误，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/profile/articles");
        window.location.href = homeUrl.toString();
      }
    };

    checkAuth();
  }, []);

  return (
    <div className="h-[60vh] flex flex-col items-center justify-center text-slate-400">
      <h2 className="text-xl font-bold text-slate-600">🚧 功能开发中</h2>
      <p className="text-sm mt-2">该模块正在紧锣密鼓地构建，敬请期待...</p>
    </div>
  );
}