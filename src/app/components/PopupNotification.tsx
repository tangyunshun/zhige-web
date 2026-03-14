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
      <div className="relative mx-4 w-full max-w-md transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all animate-in fade-in zoom-in duration-300">
        {/* 顶部装饰 */}
        <div className="relative h-24 bg-gradient-to-r from-amber-400 via-orange-500 to-pink-500">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-30"></div>
          <div className="absolute -bottom-10 left-1/2 -translate-x-1/2">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-lg">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-orange-500">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* 关闭按钮 */}
        <button
          onClick={handleDismiss}
          className="absolute right-4 top-4 rounded-full p-1 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
        >
          <X size={20} />
        </button>

        {/* 内容区域 */}
        <div className="px-6 pb-6 pt-12 text-center">
          <h3 className="mb-3 text-xl font-bold text-gray-900">
            {currentNotification.title}
          </h3>
          <div className="mb-6 whitespace-pre-line text-sm leading-relaxed text-gray-600">
            {currentNotification.content}
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-3">
            {currentNotification.link && (
              <Link
                href={currentNotification.link}
                onClick={handleDismiss}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/30 transition-all hover:shadow-xl hover:shadow-orange-500/40 active:scale-95"
              >
                {currentNotification.linkText || "查看详情"}
                <ArrowRight size={16} />
              </Link>
            )}
            <button
              onClick={handleDismiss}
              className={`rounded-xl px-6 py-3 text-sm font-medium transition-colors ${
                currentNotification.link
                  ? "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                  : "flex-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-orange-500/30 hover:shadow-xl"
              }`}
            >
              知道了
            </button>
          </div>

          {/* 指示器 */}
          {notifications.length > 1 && (
            <div className="mt-4 flex justify-center gap-1.5">
              {notifications.map((_, index) => (
                <div
                  key={index}
                  className={`h-1.5 rounded-full transition-all ${
                    index === currentIndex
                      ? "w-6 bg-orange-500"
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
