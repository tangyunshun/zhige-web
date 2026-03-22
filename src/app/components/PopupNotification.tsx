"use client";

import { useEffect, useState } from "react";
import { X, Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";

interface PopupNotification {
  id: string;
  type: string;
  title: string;
  content: string;
  link?: string;
  linkText?: string;
}

export default function PopupNotification() {
  const [notifications, setNotifications] = useState<PopupNotification[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // 用户登录后获取弹窗通知
    fetchPopupNotifications();
  }, []);

  const fetchPopupNotifications = async () => {
    try {
      const response = await fetch("/api/notifications/popup");
      const data = await response.json();

      if (data.success && data.data.length > 0) {
        setNotifications(data.data);
        setIsVisible(true);
      }
    } catch (error) {
      console.error("获取弹窗通知失败:", error);
    }
  };

  const handleDismiss = async () => {
    const currentNotification = notifications[currentIndex];

    if (currentNotification) {
      try {
        await fetch("/api/notifications/popup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ notificationId: currentNotification.id }),
        });
      } catch (error) {
        console.error("关闭通知失败:", error);
      }
    }

    // 显示下一个通知或关闭
    if (currentIndex < notifications.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsVisible(false);
    }
  };

  if (!isVisible || notifications.length === 0) {
    return null;
  }

  const currentNotification = notifications[currentIndex];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative mx-4 w-full max-w-sm transform overflow-hidden rounded-2xl bg-white shadow-xl transition-all animate-in fade-in zoom-in duration-300">
        {/* 顶部装饰 */}
        <div className="relative h-16 bg-gradient-to-r from-indigo-500 to-purple-600">
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-md">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-purple-600">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* 关闭按钮 */}
        <button
          onClick={handleDismiss}
          className="absolute right-3 top-3 rounded-full p-1 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
        >
          <X size={16} />
        </button>

        {/* 内容区域 */}
        <div className="px-5 pb-5 pt-8 text-center">
          <h3 className="mb-2 text-lg font-semibold text-gray-900">
            {currentNotification.title}
          </h3>
          <div className="mb-4 whitespace-pre-line text-xs leading-relaxed text-gray-600">
            {currentNotification.content}
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-2">
            {currentNotification.link && (
              <Link
                href={currentNotification.link}
                onClick={handleDismiss}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-3 py-2 text-xs font-medium text-white shadow-md shadow-indigo-200 transition-all hover:shadow-lg hover:shadow-indigo-300 active:scale-95"
              >
                {currentNotification.linkText || "查看详情"}
                <ArrowRight size={14} />
              </Link>
            )}
            <button
              onClick={handleDismiss}
              className={`rounded-lg px-5 py-2 text-xs font-medium transition-colors ${
                currentNotification.link
                  ? "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                  : "flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-200 hover:shadow-lg"
              }`}
            >
              知道了
            </button>
          </div>

          {/* 指示器 */}
          {notifications.length > 1 && (
            <div className="mt-3 flex justify-center gap-1">
              {notifications.map((_, index) => (
                <div
                  key={index}
                  className={`h-1 rounded-full transition-all ${
                    index === currentIndex
                      ? "w-4 bg-indigo-500"
                      : "w-1.5 bg-gray-200"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
