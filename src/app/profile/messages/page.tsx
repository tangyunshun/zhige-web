"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  ChevronLeft,
  RefreshCw,
  Filter,
  Settings,
  Crown,
  Shield,
  Wallet,
  Users,
  ExternalLink,
} from "lucide-react";

interface Notification {
  id: number;
  type: string;
  title: string;
  content: string;
  link: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

const TYPE_CONFIG: Record<string, { icon: any; color: string; label: string }> =
  {
    system: { icon: Settings, color: "text-blue-500 bg-blue-50", label: "系统" },
    creator: {
      icon: Crown,
      color: "text-amber-500 bg-amber-50",
      label: "创作者",
    },
    admin: {
      icon: Shield,
      color: "text-purple-500 bg-purple-50",
      label: "管理",
    },
    transaction: {
      icon: Wallet,
      color: "text-emerald-500 bg-emerald-50",
      label: "交易",
    },
    interaction: {
      icon: Users,
      color: "text-pink-500 bg-pink-50",
      label: "互动",
    },
  };

export default function MessagesPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeType, setActiveType] = useState("all");
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeType !== "all") params.set("type", activeType);
      if (showUnreadOnly) params.set("unread", "true");

      const response = await fetch(`/api/notifications?${params}`, {
        credentials: "include",
      });
      const result = await response.json();

      if (result.success) {
        setNotifications(result.data.notifications);
        setUnreadCount(result.data.unreadCount);
      }
    } catch (error) {
      console.error("获取消息失败:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [activeType, showUnreadOnly]);

  const markAsRead = async (ids: number[]) => {
    try {
      await fetch("/api/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ action: "markRead", notificationIds: ids }),
      });
      fetchNotifications();
    } catch (error) {
      console.error("标记已读失败:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await fetch("/api/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ action: "markAllRead" }),
      });
      fetchNotifications();
    } catch (error) {
      console.error("全部标记已读失败:", error);
    }
  };

  const deleteNotification = async (id: number) => {
    try {
      await fetch(`/api/notifications?id=${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      fetchNotifications();
    } catch (error) {
      console.error("删除消息失败:", error);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "刚刚";
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString("zh-CN");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            <ChevronLeft size={20} className="text-slate-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-800">消息中心</h1>
            <p className="text-sm text-slate-500">
              {unreadCount > 0
                ? `您有 ${unreadCount} 条未读消息`
                : "暂无未读消息"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchNotifications}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
          >
            <RefreshCw size={16} />
            刷新
          </button>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3 py-2 text-sm text-white hover:bg-indigo-600"
            >
              <CheckCheck size={16} />
              全部已读
            </button>
          )}
        </div>
      </div>

      {/* 筛选器 */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-4">
        <Filter size={16} className="text-slate-400" />
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveType("all")}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              activeType === "all"
                ? "bg-indigo-500 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            全部
          </button>
          {Object.entries(TYPE_CONFIG).map(([type, config]) => (
            <button
              key={type}
              onClick={() => setActiveType(type)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                activeType === type
                  ? "bg-indigo-500 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {config.label}
            </button>
          ))}
        </div>
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={showUnreadOnly}
            onChange={(e) => setShowUnreadOnly(e.target.checked)}
            className="rounded border-slate-300"
          />
          仅显示未读
        </label>
      </div>

      {/* 消息列表 */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="flex h-40 items-center justify-center rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-2 text-slate-400">
              <RefreshCw size={20} className="animate-spin" />
              加载中...
            </div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white">
            <Bell size={40} className="text-slate-300" />
            <p className="mt-2 text-slate-400">暂无消息</p>
          </div>
        ) : (
          notifications.map((notification) => {
            const typeConfig =
              TYPE_CONFIG[notification.type] || TYPE_CONFIG.system;
            const Icon = typeConfig.icon;

            return (
              <div
                key={notification.id}
                className={`group rounded-xl border bg-white p-4 transition-all hover:shadow-md ${
                  notification.isRead
                    ? "border-slate-200"
                    : "border-indigo-200 bg-indigo-50/30"
                }`}
              >
                <div className="flex gap-4">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${typeConfig.color}`}
                  >
                    <Icon size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className={`font-medium ${notification.isRead ? "text-slate-700" : "text-slate-900"}`}
                      >
                        {notification.title}
                      </h3>
                      <span className="shrink-0 text-xs text-slate-400">
                        {formatDate(notification.createdAt)}
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-sm ${notification.isRead ? "text-slate-500" : "text-slate-600"}`}
                    >
                      {notification.content}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      {notification.link && (
                        <Link
                          href={notification.link}
                          onClick={() =>
                            !notification.isRead &&
                            markAsRead([notification.id])
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-100 px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-200"
                        >
                          查看详情
                          <ExternalLink size={12} />
                        </Link>
                      )}
                      {!notification.isRead && (
                        <button
                          onClick={() => markAsRead([notification.id])}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200"
                        >
                          <Check size={12} />
                          标记已读
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotification(notification.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 opacity-0 transition-opacity hover:bg-red-50 hover:text-red-500 group-hover:opacity-100"
                      >
                        <Trash2 size={12} />
                        删除
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
