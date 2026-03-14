"use client";

import { Clock, Mail, Phone, MessageCircle, QrCode } from "lucide-react";
import Link from "next/link";

export function Footer() {
  const handleOnlineMessage = () => {
    const event = new CustomEvent("openChatWidget");
    window.dispatchEvent(event);
  };

  return (
    <footer className="border-t border-white/20 bg-gradient-to-br from-[#4e54c8] via-[#6B73D9] to-[#8f94fb] py-12 text-white">
      <div className="mx-auto mb-8 max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-16 md:grid-cols-2">
          <div>
            <h3 className="mb-6 text-lg font-bold text-white">
              有疑问？联系我们
            </h3>
            <p className="mb-6 text-sm text-white/80">
              如果您有任何问题或建议，欢迎通过以下方式与我们联系。我们会在24小时内回复您。
            </p>
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-8">
                <div className="flex items-center gap-3">
                  <Phone size={16} className="text-white/70" />
                  <span className="text-sm text-white/90">
                    客服热线 029-123-456
                  </span>
                </div>
                <button
                  onClick={handleOnlineMessage}
                  className="flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-bold text-blue-600 transition-all hover:bg-white/90"
                >
                  <MessageCircle size={14} className="text-blue-600" />
                  在线留言
                </button>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={16} className="text-white/70" />
                <span className="text-sm text-white/90">
                  电子邮箱 yunshun@zhige.com
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Clock size={16} className="text-white/70" />
                <span className="text-sm text-white/90">
                  工作时间 周一至周五 9:00-21:00
                </span>
              </div>
            </div>
          </div>
          <div>
            <h3 className="mb-6 text-lg font-bold text-white">关注我们</h3>
            <div className="grid grid-cols-3 gap-4">
              {["微信公众号", "微信小程序", "新浪微博"].map((txt) => (
                <div key={txt} className="text-center">
                  <div className="mb-2 flex items-center justify-center rounded-lg border border-white/20 bg-white p-4 shadow-sm">
                    <QrCode size={120} className="text-slate-900" />
                  </div>
                  <p className="text-xs font-medium text-white/90">{txt}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl border-t border-white/20 px-6 pt-8">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-8 text-sm">
            <div className="text-white/70">
              © 2026 知阁 ZhiGe rights reserved. 陕ICP备XXXXXXXX号-1
            </div>
            <div className="flex gap-8">
              <Link
                href="/agreement?type=terms"
                className="text-xs text-white/70 transition-colors hover:text-white"
                target="_blank"
                rel="noopener noreferrer"
              >
                服务条款
              </Link>
              <Link
                href="/agreement?type=privacy"
                className="text-xs text-white/70 transition-colors hover:text-white"
                target="_blank"
                rel="noopener noreferrer"
              >
                隐私政策
              </Link>
              <Link
                href="/help"
                className="text-xs text-white/70 transition-colors hover:text-white"
                target="_blank"
                rel="noopener noreferrer"
              >
                帮助中心
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
