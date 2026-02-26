"use client";

import { useState } from "react";
import {
  Bell,
  Book,
  ChevronDown,
  Menu,
  MessageCircle,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const navItems = [
    { name: "首页", href: "/", active: true },
    { name: "数据仪表", href: "/data-board", active: false },
    { name: "文件市场", href: "/market", active: false },
    { name: "社区讨论", href: "/community", active: false },
  ];

  const moreItems = ["排行榜", "消息中心", "系统管理"];

  const notifications = [
    {
      title: "帐号异常提醒",
      desc: "您的账号在异常地点登录",
      time: "2026-01-29 13:08",
    },
    {
      title: "内容审核通知",
      desc: "您发布的内容已通过审核",
      time: "2026-01-29 13:08",
    },
  ];

  const messages = [
    {
      user: "李明",
      content: "你好，请问可以帮我看看这个问题吗？",
      time: "10分钟前",
    },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg">
              <img
                src="/icons/zhige.png"
                alt="知阁"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-lg font-bold text-slate-800">知阁 ZhiGe</span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`relative px-2 py-6 text-sm font-semibold transition-all duration-300 ${item.active ? "text-indigo-600" : "text-slate-600 hover:text-indigo-500"}`}
              >
                {item.name}
                {item.active && (
                  <span className="absolute bottom-0 left-1/2 h-1 w-4 -translate-x-1/2 rounded-full bg-indigo-600"></span>
                )}
              </Link>
            ))}
            <div className="relative">
              <button
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                className="relative flex items-center gap-1 px-2 py-6 text-sm font-semibold text-slate-600 transition-all duration-300 hover:text-indigo-500"
              >
                更多 <ChevronDown className="h-4 w-4" />
              </button>
              {showMoreMenu && (
                <div className="absolute left-0 top-full z-50 mt-1 w-32 rounded-lg border bg-white shadow-xl">
                  {moreItems.map((item) => (
                    <button
                      key={item}
                      className="w-full px-4 py-2 text-left text-sm text-slate-600 transition-colors hover:bg-slate-100"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Search & Actions */}
          <div className="hidden items-center gap-3 md:flex">
            <div className="relative">
              <input
                type="text"
                placeholder="搜索..."
                className="w-40 rounded-full border-0 bg-slate-100 py-1.5 pl-9 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 lg:w-56"
              />
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowMessages(false);
                }}
                className="relative rounded-full p-2 hover:bg-slate-100"
              >
                <Bell className="h-5 w-5 text-slate-600" />
                <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                  7
                </span>
              </button>
              {showNotifications && (
                <div className="absolute right-0 top-12 z-50 w-80 rounded-xl border bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b p-3">
                    <span className="font-medium text-slate-800">消息中心</span>
                    <span className="text-sm text-slate-400">共 7 条未读</span>
                  </div>
                  <div className="flex border-b">
                    <button className="flex-1 border-b-2 border-indigo-600 py-2 text-sm font-medium text-indigo-600">
                      系统 (6)
                    </button>
                    <button className="flex-1 py-2 text-sm text-slate-400">
                      私信 (1)
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.map((n, i) => (
                      <div
                        key={i}
                        className="cursor-pointer border-b p-3 last:border-0 hover:bg-slate-100"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100">
                            <Bell className="h-4 w-4 text-amber-500" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-slate-800">
                              {n.title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {n.desc}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {n.time}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t p-3">
                    <button className="w-full text-center text-sm text-indigo-600 hover:underline">
                      查看全部消息
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Messages */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowMessages(!showMessages);
                  setShowNotifications(false);
                }}
                className="rounded-full p-2 hover:bg-slate-100"
              >
                <Book className="h-5 w-5 text-slate-600" />
              </button>
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 rounded-full bg-slate-100 py-1 pl-1 pr-3 hover:bg-slate-200"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500">
                  <span className="text-xs font-bold text-white">管</span>
                </div>
                <span className="text-sm text-slate-800">超级管理员</span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>
              {showUserMenu && (
                <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded-lg border bg-white shadow-xl">
                  <div className="border-b p-3">
                    <p className="font-medium text-slate-800">超级管理员</p>
                    <p className="text-sm text-slate-400">admin@163.com</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-700">
                        积分: 500
                      </span>
                    </div>
                  </div>
                  <button className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-600 transition-colors hover:bg-slate-100">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-blue-100 text-blue-600">
                      👤
                    </span>
                    个人中心
                  </button>
                  <button className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-600 transition-colors hover:bg-slate-100">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-amber-100">
                      📁
                    </span>
                    我的文件
                  </button>
                  <button className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-600 transition-colors hover:bg-slate-100">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-green-100">
                      📝
                    </span>
                    我的帖子
                  </button>
                  <div className="border-t border-slate-200"></div>
                  <button className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-600 transition-colors hover:bg-slate-100">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-purple-100">
                      ⚙️
                    </span>
                    更多功能
                  </button>
                  <div className="border-t border-slate-200"></div>
                  <button className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 transition-colors hover:bg-slate-100">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-red-100">
                      🚪
                    </span>
                    退出登录
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <button
            className="rounded-lg p-2 hover:bg-slate-100 md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6 text-slate-600" />
            ) : (
              <Menu className="h-6 w-6 text-slate-600" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 py-4 md:hidden">
            <div className="mb-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="搜索..."
                  className="w-full rounded-full border-0 bg-slate-100 py-2 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400"
                />
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>
            <nav className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`w-full rounded-lg px-4 py-2 text-left text-sm font-medium ${item.active ? "bg-slate-100 text-indigo-600" : "text-slate-600 hover:bg-slate-100"}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              {moreItems.map((item) => (
                <button
                  key={item}
                  className="w-full rounded-lg px-4 py-2 text-left text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  {item}
                </button>
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* Floating chat button */}
      <button className="fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 shadow-lg transition-opacity hover:opacity-90">
        <MessageCircle className="h-6 w-6 text-white" />
        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
          2
        </span>
      </button>
    </header>
  );
}
