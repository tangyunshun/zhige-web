"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  Bell,
  Mail,
  MessageSquare,
  Smartphone,
} from "lucide-react";

export default function NotificationsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState({
    emailNotification: true,
    pushNotification: true,
    smsNotification: false,
    commentNotification: true,
    likeNotification: true,
    followNotification: true,
    systemNotification: true,
    marketingNotification: false,
  });

  const handleToggle = (key: keyof typeof settings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="animate-fade-in-up space-y-4">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 p-4 text-white shadow-md">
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
              <h1 className="text-lg font-bold">通知设置</h1>
              <p className="mt-0.5 text-xs text-amber-100">管理您的通知偏好</p>
            </div>
          </div>
          <Bell className="h-8 w-8 text-white/20" />
        </div>
      </div>

      {/* 通知渠道 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <h2 className="font-semibold text-slate-800">通知渠道</h2>
          <p className="mt-1 text-xs text-slate-500">选择您接收通知的方式</p>
        </div>
        <div className="divide-y divide-slate-100">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100">
                <Mail className="h-4 w-4 text-blue-600" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <h3 className="font-medium text-slate-800">邮件通知</h3>
                <p className="mt-1 text-xs text-slate-500">
                  接收重要更新和提醒
                </p>
              </div>
            </div>
            <button
              onClick={() => handleToggle("emailNotification")}
              className={`h-5 w-10 rounded-full transition-colors ${
                settings.emailNotification ? "bg-indigo-600" : "bg-slate-300"
              }`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${
                  settings.emailNotification
                    ? "translate-x-5"
                    : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-green-100">
                <Smartphone className="h-4 w-4 text-green-600" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <h3 className="font-medium text-slate-800">推送通知</h3>
                <p className="mt-1 text-xs text-slate-500">接收实时消息推送</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle("pushNotification")}
              className={`h-5 w-10 rounded-full transition-colors ${
                settings.pushNotification ? "bg-indigo-600" : "bg-slate-300"
              }`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${
                  settings.pushNotification
                    ? "translate-x-5"
                    : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-purple-100">
                <MessageSquare className="h-4 w-4 text-purple-600" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <h3 className="font-medium text-slate-800">短信通知</h3>
                <p className="mt-1 text-xs text-slate-500">
                  接收短信验证码和提醒
                </p>
              </div>
            </div>
            <button
              onClick={() => handleToggle("smsNotification")}
              className={`h-5 w-10 rounded-full transition-colors ${
                settings.smsNotification ? "bg-indigo-600" : "bg-slate-300"
              }`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${
                  settings.smsNotification ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* 通知类型 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <h2 className="font-semibold text-slate-800">通知类型</h2>
          <p className="mt-1 text-xs text-slate-500">
            选择您希望接收的通知内容
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          {[
            {
              key: "commentNotification",
              label: "评论通知",
              desc: "有人评论您的内容时通知我",
            },
            {
              key: "likeNotification",
              label: "点赞通知",
              desc: "有人点赞您的内容时通知我",
            },
            {
              key: "followNotification",
              label: "关注通知",
              desc: "有人关注我时通知我",
            },
            {
              key: "systemNotification",
              label: "系统通知",
              desc: "接收系统更新和维护信息",
            },
            {
              key: "marketingNotification",
              label: "营销通知",
              desc: "接收活动和优惠信息",
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between p-4"
            >
              <div className="min-w-0 flex-1 text-left">
                <h3 className="font-medium text-slate-800">{item.label}</h3>
                <p className="mt-1 text-xs text-slate-500">{item.desc}</p>
              </div>
              <button
                onClick={() => handleToggle(item.key as keyof typeof settings)}
                className={`h-5 w-10 rounded-full transition-colors ${
                  settings[item.key as keyof typeof settings]
                    ? "bg-indigo-600"
                    : "bg-slate-300"
                }`}
              >
                <div
                  className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${
                    settings[item.key as keyof typeof settings]
                      ? "translate-x-5"
                      : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
