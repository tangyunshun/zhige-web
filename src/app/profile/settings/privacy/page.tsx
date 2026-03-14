"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  Eye,
  UserSearch,
  Lock,
  Share2,
  EyeOff,
} from "lucide-react";

export default function PrivacyPage() {
  const router = useRouter();
  const [settings, setSettings] = useState({
    profileVisible: true,
    allowSearch: true,
    showOnlineStatus: true,
    allowFollow: true,
    shareData: false,
    showActivity: true,
  });

  const handleToggle = (key: keyof typeof settings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="animate-fade-in-up space-y-4">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 p-4 text-white shadow-md">
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push("/profile/settings")}
              className="rounded-full p-1 transition hover:bg-white/10"
              aria-label="返回设置"
            >
              <ChevronLeft className="h-4 w-4 text-white" />
            </button>
            <div>
              <h1 className="text-lg font-bold">隐私设置</h1>
              <p className="mt-0.5 text-xs text-purple-100">控制您的隐私偏好</p>
            </div>
          </div>
          <Eye className="h-8 w-8 text-white/20" />
        </div>
      </div>

      {/* 个人资料可见性 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <h2 className="font-semibold text-slate-800">个人资料可见性</h2>
          <p className="mt-1 text-xs text-slate-500">
            控制其他用户如何查看您的信息
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100">
                <UserSearch className="h-4 w-4 text-blue-600" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <h3 className="font-medium text-slate-800">公开个人资料</h3>
                <p className="mt-1 text-xs text-slate-500">
                  允许其他用户查看您的个人资料
                </p>
              </div>
            </div>
            <button
              onClick={() => handleToggle("profileVisible")}
              className={`h-5 w-10 rounded-full transition-colors ${
                settings.profileVisible ? "bg-indigo-600" : "bg-slate-300"
              }`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${
                  settings.profileVisible ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-green-100">
                <EyeOff className="h-4 w-4 text-green-600" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <h3 className="font-medium text-slate-800">在线状态</h3>
                <p className="mt-1 text-xs text-slate-500">
                  显示您的在线/离线状态
                </p>
              </div>
            </div>
            <button
              onClick={() => handleToggle("showOnlineStatus")}
              className={`h-5 w-10 rounded-full transition-colors ${
                settings.showOnlineStatus ? "bg-indigo-600" : "bg-slate-300"
              }`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${
                  settings.showOnlineStatus
                    ? "translate-x-5"
                    : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-purple-100">
                <Lock className="h-4 w-4 text-purple-600" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <h3 className="font-medium text-slate-800">允许关注</h3>
                <p className="mt-1 text-xs text-slate-500">
                  允许其他用户关注您
                </p>
              </div>
            </div>
            <button
              onClick={() => handleToggle("allowFollow")}
              className={`h-5 w-10 rounded-full transition-colors ${
                settings.allowFollow ? "bg-indigo-600" : "bg-slate-300"
              }`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${
                  settings.allowFollow ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* 搜索与数据 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <h2 className="font-semibold text-slate-800">搜索与数据</h2>
          <p className="mt-1 text-xs text-slate-500">
            控制搜索可见性和数据分享
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-amber-100">
                <UserSearch className="h-4 w-4 text-amber-600" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <h3 className="font-medium text-slate-800">允许被搜索</h3>
                <p className="mt-1 text-xs text-slate-500">
                  其他用户可以通过搜索找到您
                </p>
              </div>
            </div>
            <button
              onClick={() => handleToggle("allowSearch")}
              className={`h-5 w-10 rounded-full transition-colors ${
                settings.allowSearch ? "bg-indigo-600" : "bg-slate-300"
              }`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${
                  settings.allowSearch ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-rose-100">
                <Share2 className="h-4 w-4 text-rose-600" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <h3 className="font-medium text-slate-800">数据分享</h3>
                <p className="mt-1 text-xs text-slate-500">
                  允许平台使用您的数据改进服务
                </p>
              </div>
            </div>
            <button
              onClick={() => handleToggle("shareData")}
              className={`h-5 w-10 rounded-full transition-colors ${
                settings.shareData ? "bg-indigo-600" : "bg-slate-300"
              }`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${
                  settings.shareData ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-cyan-100">
                <Eye className="h-4 w-4 text-cyan-600" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <h3 className="font-medium text-slate-800">活动动态</h3>
                <p className="mt-1 text-xs text-slate-500">
                  显示您的动态和活动记录
                </p>
              </div>
            </div>
            <button
              onClick={() => handleToggle("showActivity")}
              className={`h-5 w-10 rounded-full transition-colors ${
                settings.showActivity ? "bg-indigo-600" : "bg-slate-300"
              }`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${
                  settings.showActivity ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
