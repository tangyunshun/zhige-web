"use client"

import { useState } from "react"
import { Bell, Book, ChevronDown, Menu, MessageCircle, Search, X } from "lucide-react"

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showMessages, setShowMessages] = useState(false)
  const [showMoreMenu, setShowMoreMenu] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  const navItems = [
    { name: "首页", active: true },
    { name: "数据仪表", active: false },
    { name: "文件市场", active: false },
    { name: "社区讨论", active: false },
  ]

  const moreItems = ["排行榜", "消息中心", "系统管理"]

  const notifications = [
    { title: "帐号异常提醒", desc: "您的账号在异常地点登录", time: "2026-01-29 13:08" },
    { title: "内容审核通知", desc: "您发布的内容已通过审核", time: "2026-01-29 13:08" },
  ]

  const messages = [
    { user: "李明", content: "你好，请问可以帮我看看这个问题吗？", time: "10分钟前" },
  ]

  return (
    <header className="bg-header text-header-foreground sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <Book className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-white">知阁 ZhiGe</span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.name}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  item.active
                    ? "bg-white text-header"
                    : "text-white/90 hover:text-white hover:bg-white/10"
                }`}
              >
                {item.name}
              </button>
            ))}
            <div className="relative">
              <button
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                className="px-4 py-1.5 rounded-full text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 flex items-center gap-1"
              >
                更多 <ChevronDown className="w-4 h-4" />
              </button>
              {showMoreMenu && (
                <div className="absolute left-0 top-full mt-1 w-32 bg-white rounded-lg shadow-xl border z-50">
                  {moreItems.map((item) => (
                    <button
                      key={item}
                      className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted/50 transition-colors"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Search & Actions */}
          <div className="hidden md:flex items-center gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="搜索..."
                className="w-40 lg:w-56 bg-white/20 border-0 rounded-full py-1.5 pl-9 pr-4 text-sm text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications)
                  setShowMessages(false)
                }}
                className="relative p-2 rounded-full hover:bg-white/10"
              >
                <Bell className="w-5 h-5 text-white" />
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white">
                  7
                </span>
              </button>
              {showNotifications && (
                <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border z-50">
                  <div className="p-3 border-b flex items-center justify-between">
                    <span className="font-medium text-foreground">消息中心</span>
                    <span className="text-sm text-muted-foreground">共 7 条未读</span>
                  </div>
                  <div className="flex border-b">
                    <button className="flex-1 py-2 text-sm font-medium text-header border-b-2 border-header">
                      系统 (6)
                    </button>
                    <button className="flex-1 py-2 text-sm text-muted-foreground">私信 (1)</button>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.map((n, i) => (
                      <div key={i} className="p-3 hover:bg-muted/50 cursor-pointer border-b last:border-0">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                            <Bell className="w-4 h-4 text-amber-500" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-foreground">{n.title}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{n.desc}</p>
                            <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-3 border-t">
                    <button className="w-full text-center text-sm text-header hover:underline">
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
                  setShowMessages(!showMessages)
                  setShowNotifications(false)
                }}
                className="p-2 rounded-full hover:bg-white/10"
              >
                <Book className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 rounded-full pl-1 pr-3 py-1"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">管</span>
                </div>
                <span className="text-sm text-white">超级管理员</span>
                <ChevronDown className="w-4 h-4 text-white/70" />
              </button>
              {showUserMenu && (
                <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-lg shadow-xl border z-50">
                  <div className="p-3 border-b">
                    <p className="font-medium text-foreground">超级管理员</p>
                    <p className="text-sm text-muted-foreground">admin@163.com</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded">积分: 500</span>
                    </div>
                  </div>
                  <button className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted/50 transition-colors flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-blue-100 flex items-center justify-center text-blue-600">👤</span>
                    个人中心
                  </button>
                  <button className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted/50 transition-colors flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-amber-100 flex items-center justify-center">📁</span>
                    我的文件
                  </button>
                  <button className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted/50 transition-colors flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-green-100 flex items-center justify-center">📝</span>
                    我的帖子
                  </button>
                  <div className="border-t border-border"></div>
                  <button className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted/50 transition-colors flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-purple-100 flex items-center justify-center">⚙️</span>
                    更多功能
                  </button>
                  <div className="border-t border-border"></div>
                  <button className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-muted/50 transition-colors flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-red-100 flex items-center justify-center">🚪</span>
                    退出登录
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-white/10"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 text-white" />
            ) : (
              <Menu className="w-6 h-6 text-white" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/10">
            <div className="mb-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="搜索..."
                  className="w-full bg-white/20 border-0 rounded-full py-2 pl-10 pr-4 text-sm text-white placeholder:text-white/60"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
              </div>
            </div>
            <nav className="space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.name}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm font-medium ${
                    item.active ? "bg-white/20 text-white" : "text-white/80 hover:bg-white/10"
                  }`}
                >
                  {item.name}
                </button>
              ))}
              {moreItems.map((item) => (
                <button
                  key={item}
                  className="w-full text-left px-4 py-2 rounded-lg text-sm font-medium text-white/80 hover:bg-white/10"
                >
                  {item}
                </button>
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* Floating chat button */}
      <button className="fixed bottom-6 right-6 w-12 h-12 bg-header rounded-full shadow-lg flex items-center justify-center hover:opacity-90 transition-opacity z-50">
        <MessageCircle className="w-6 h-6 text-white" />
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white">
          2
        </span>
      </button>
    </header>
  )
}
