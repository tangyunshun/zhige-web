"use client"

import { useState } from "react"
import {
  AlertTriangle,
  BarChart3,
  Bell,
  BookOpen,
  CheckCircle,
  Clock,
  Coins,
  Eye,
  FileSearch,
  FileText,
  Folder,
  FolderOpen,
  HelpCircle,
  Home,
  LayoutDashboard,
  LineChart,
  Lock,
  MessageSquare,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  TrendingUp,
  User,
  UserCheck,
  Users,
} from "lucide-react"

export function HelpDocs() {
  const [searchQuery, setSearchQuery] = useState("")

  const helpArticles = [
    { icon: LineChart, iconBg: "bg-blue-100", iconColor: "text-blue-600", title: "核心指标", views: 3, date: "2026年1月29日" },
    { icon: Settings, iconBg: "bg-amber-100", iconColor: "text-amber-600", title: "系统设置", views: 0, date: "2026年1月29日" },
    { icon: FolderOpen, iconBg: "bg-pink-100", iconColor: "text-pink-600", title: "文件类型管理", views: 0, date: "2026年1月29日" },
    { icon: BarChart3, iconBg: "bg-blue-100", iconColor: "text-blue-600", title: "系统状态", views: 3, date: "2026年1月29日" },
    { icon: Bell, iconBg: "bg-amber-100", iconColor: "text-amber-600", title: "通知列表", views: 0, date: "2026年1月29日" },
    { icon: FileText, iconBg: "bg-blue-100", iconColor: "text-blue-600", title: "帖子列表", views: 0, date: "2026年1月29日" },
    { icon: LayoutDashboard, iconBg: "bg-amber-100", iconColor: "text-amber-600", title: "版块列表", views: 0, date: "2026年1月29日" },
    { icon: Lock, iconBg: "bg-blue-100", iconColor: "text-blue-600", title: "权限申请", views: 0, date: "2026年1月29日" },
    { icon: MessageSquare, iconBg: "bg-gray-100", iconColor: "text-gray-600", title: "留言管理", views: 0, date: "2026年1月29日" },
    { icon: Coins, iconBg: "bg-amber-100", iconColor: "text-amber-600", title: "提现审核", views: 0, date: "2026年1月29日" },
    { icon: BarChart3, iconBg: "bg-blue-100", iconColor: "text-blue-600", title: "数据仪表", views: 0, date: "2026年1月29日" },
    { icon: FileSearch, iconBg: "bg-green-100", iconColor: "text-green-600", title: "文件下架审核", views: 0, date: "2026年1月29日" },
    { icon: Folder, iconBg: "bg-amber-100", iconColor: "text-amber-600", title: "文件市场", views: 0, date: "2026年1月29日" },
    { icon: Shield, iconBg: "bg-red-100", iconColor: "text-red-600", title: "敏感词配置", views: 0, date: "2026年1月29日" },
    { icon: AlertTriangle, iconBg: "bg-amber-100", iconColor: "text-amber-600", title: "举报管理", views: 0, date: "2026年1月29日" },
    { icon: CheckCircle, iconBg: "bg-green-100", iconColor: "text-green-600", title: "版块审核", views: 0, date: "2026年1月29日" },
    { icon: Settings, iconBg: "bg-blue-100", iconColor: "text-blue-600", title: "菜单管理", views: 0, date: "2026年1月29日" },
    { icon: LayoutDashboard, iconBg: "bg-pink-100", iconColor: "text-pink-600", title: "版块管理", views: 0, date: "2026年1月29日" },
    { icon: FileText, iconBg: "bg-amber-100", iconColor: "text-amber-600", title: "内容管理", views: 0, date: "2026年1月29日" },
    { icon: BarChart3, iconBg: "bg-blue-100", iconColor: "text-blue-600", title: "文件类型分布", views: 1, date: "2026年1月29日" },
    { icon: UserCheck, iconBg: "bg-pink-100", iconColor: "text-pink-600", title: "角色管理", views: 0, date: "2026年1月29日" },
    { icon: TrendingUp, iconBg: "bg-red-100", iconColor: "text-red-600", title: "平台活跃度", views: 0, date: "2026年1月29日" },
    { icon: MessageSquare, iconBg: "bg-gray-100", iconColor: "text-gray-600", title: "社区讨论", views: 0, date: "2026年1月29日" },
    { icon: Lock, iconBg: "bg-amber-100", iconColor: "text-amber-600", title: "权限管理", views: 0, date: "2026年1月29日" },
    { icon: BarChart3, iconBg: "bg-pink-100", iconColor: "text-pink-600", title: "排行榜", views: 0, date: "2026年1月29日" },
    { icon: LineChart, iconBg: "bg-blue-100", iconColor: "text-blue-600", title: "互动趋势", views: 1, date: "2026年1月29日" },
    { icon: TrendingUp, iconBg: "bg-pink-100", iconColor: "text-pink-600", title: "最新动态", views: 0, date: "2026年1月29日" },
    { icon: Coins, iconBg: "bg-amber-100", iconColor: "text-amber-600", title: "充值中心", views: 0, date: "2026年1月29日" },
    { icon: Settings, iconBg: "bg-blue-100", iconColor: "text-blue-600", title: "系统管理", views: 0, date: "2026年1月29日" },
    { icon: HelpCircle, iconBg: "bg-pink-100", iconColor: "text-pink-600", title: "帮助", views: 0, date: "2026年1月29日" },
    { icon: User, iconBg: "bg-blue-100", iconColor: "text-blue-600", title: "个人中心", views: 0, date: "2026年1月29日" },
    { icon: Folder, iconBg: "bg-amber-100", iconColor: "text-amber-600", title: "文件列表", views: 0, date: "2026年1月29日" },
    { icon: Bell, iconBg: "bg-gray-100", iconColor: "text-gray-600", title: "消息中心", views: 0, date: "2026年1月29日" },
    { icon: MessageSquare, iconBg: "bg-blue-100", iconColor: "text-blue-600", title: "联系我们", views: 0, date: "2026年1月29日" },
    { icon: Bell, iconBg: "bg-amber-100", iconColor: "text-amber-600", title: "通知中心", views: 0, date: "2026年1月29日" },
    { icon: Users, iconBg: "bg-pink-100", iconColor: "text-pink-600", title: "用户管理", views: 1, date: "2026年1月29日" },
  ]

  const filteredArticles = helpArticles.filter((article) =>
    article.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Page Header */}
      <div className="bg-header/5 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-header rounded-xl flex items-center justify-center">
              <BookOpen className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">帮助文档中心</h1>
              <p className="text-muted-foreground">管理员功能操作指南</p>
            </div>
          </div>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center gap-2 text-sm">
          <Home className="w-4 h-4 text-muted-foreground" />
          <span className="text-muted-foreground">首页</span>
          <span className="text-muted-foreground">/</span>
          <span className="text-foreground">帮助文档</span>
        </div>
      </div>

      {/* Search */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="relative max-w-xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="搜索帮助文档..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-card border border-border rounded-xl py-3 pl-12 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-header/20"
          />
        </div>
      </div>

      {/* Articles Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredArticles.map((article, index) => (
            <div
              key={index}
              className="bg-card rounded-xl p-4 border border-border hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 ${article.iconBg} rounded-lg flex items-center justify-center shrink-0`}
                >
                  <article.icon className={`w-5 h-5 ${article.iconColor}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-card-foreground mb-1">{article.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" /> {article.views}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {article.date}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
