'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Search, Bell, User, Home, BarChart3, FileText, MessageSquare, Menu, X } from 'lucide-react'

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)

  return (
    <nav className="fixed top-0 w-full z-50 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 backdrop-blur-md shadow-md shadow-purple-500/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* 左侧 Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center">
              <span className="text-2xl font-bold text-white">
                知阁 <span className="font-normal">ZhiGe</span>
              </span>
            </Link>
          </div>

          {/* 中间导航链接（桌面端） */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="/"
              className="flex items-center text-white/90 hover:text-white font-medium transition-colors"
            >
              <Home className="w-4 h-4 mr-2 text-white/80" />
              首页
            </Link>
            <Link
              href="/"
              className="flex items-center text-white/90 hover:text-white font-medium transition-colors"
            >
              <BarChart3 className="w-4 h-4 mr-2 text-white/80" />
              数据仪表
            </Link>
            <Link
              href="/"
              className="flex items-center text-white/90 hover:text-white font-medium transition-colors"
            >
              <FileText className="w-4 h-4 mr-2 text-white/80" />
              文件市场
            </Link>
            <Link
              href="/"
              className="flex items-center text-white/90 hover:text-white font-medium transition-colors"
            >
              <MessageSquare className="w-4 h-4 mr-2 text-white/80" />
              社区讨论
            </Link>
            <Link
              href="/"
              className="flex items-center text-white/90 hover:text-white font-medium transition-colors"
            >
              更多
            </Link>
          </div>

          {/* 右侧控件 */}
          <div className="flex items-center space-x-4">
            {/* 搜索框 */}
            <div className="hidden md:block relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-white/80" />
              </div>
              <input
                type="text"
                placeholder="搜索..."
                className="pl-10 pr-4 py-2 rounded-full bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 focus:bg-white/30"
              />
            </div>

            {/* 通知铃铛 */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="p-2 rounded-full hover:bg-white/10 transition-colors"
              >
                <Bell className="w-5 h-5 text-white/80" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              {isNotificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 py-2 z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <h3 className="font-medium text-gray-900">通知</h3>
                  </div>
                  <div className="px-4 py-3 hover:bg-gray-50 transition-colors">
                    <p className="text-sm text-gray-900">您有新的消息</p>
                    <p className="text-xs text-gray-500">5分钟前</p>
                  </div>
                  <div className="px-4 py-3 hover:bg-gray-50 transition-colors">
                    <p className="text-sm text-gray-900">文件已上传成功</p>
                    <p className="text-xs text-gray-500">1小时前</p>
                  </div>
                </div>
              )}
            </div>

            {/* 用户头像 */}
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center space-x-2 p-2 rounded-full hover:bg-white/10 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <User className="w-4 h-4 text-white/80" />
                </div>
              </button>
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 py-2 z-50">
                  <Link
                    href="/profile"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    个人资料
                  </Link>
                  <Link
                    href="/dashboard"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    我的主页
                  </Link>
                  <Link
                    href="/auth/login"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    登录/注册
                  </Link>
                </div>
              )}
            </div>

            {/* 移动端菜单按钮 */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 rounded-md hover:bg-white/10 transition-colors"
              >
                {isMenuOpen ? (
                  <X className="w-6 h-6 text-white/80" />
                ) : (
                  <Menu className="w-6 h-6 text-white/80" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 移动端菜单 */}
        {isMenuOpen && (
          <div className="md:hidden py-4 space-y-4 border-t border-white/20">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-white/80" />
              </div>
              <input
                type="text"
                placeholder="搜索..."
                className="w-full pl-10 pr-4 py-2 rounded-full bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 focus:bg-white/30"
              />
            </div>
            <div className="space-y-2">
              <Link
                href="/"
                className="block px-4 py-2 text-white/90 hover:text-white rounded-md transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                首页
              </Link>
              <Link
                href="/"
                className="block px-4 py-2 text-white/90 hover:text-white rounded-md transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                数据仪表
              </Link>
              <Link
                href="/"
                className="block px-4 py-2 text-white/90 hover:text-white rounded-md transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                文件市场
              </Link>
              <Link
                href="/"
                className="block px-4 py-2 text-white/90 hover:text-white rounded-md transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                社区讨论
              </Link>
              <Link
                href="/"
                className="block px-4 py-2 text-white/90 hover:text-white rounded-md transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                更多
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
