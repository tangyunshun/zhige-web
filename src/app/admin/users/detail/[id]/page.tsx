"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Clock,
  Shield,
  Star,
  ThumbsUp,
  MessageSquare,
  Eye,
  Download,
  Heart,
  Share2,
  Package,
  Coins,
  ChevronLeft,
  Edit3,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Info,
  Zap,
} from "lucide-react";
import { useAdmin } from "../../../components/AdminContext";
import AdminHeader from "../../../components/AdminHeader";
import { getUserAvatar } from "@/lib/avatar-utils";

interface UserDetail {
  id: string;
  username: string;
  nickname: string;
  avatar: string;
  role: string;
  roleName: string;
  level: number;
  points: number;
  email: string;
  phone: string;
  bio: string;
  gender: string;
  tags: string[];
  lastActive: string;
  joined: string;
  status: string;
  riskScore: number;
  riskLevel: string;
  stats: {
    posts: number;
    resources: number;
    downloads: number;
    followers: number;
    following: number;
  };
  riskStats: {
    anomalies: number;
    violations: number;
    reports: number;
  };
}

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user: adminUser } = useAdmin();

  const [userDetail, setUserDetail] = useState<UserDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchUserDetail();
    }
  }, [id]);

  const fetchUserDetail = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(`/api/admin/users/${id}`, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUserDetail(data.data);
        } else {
          setError(data.message || "获取用户详情失败");
        }
      } else {
        setError(`获取用户详情失败: ${response.status}`);
      }
    } catch (err) {
      setError(
        `获取用户详情失败: ${err instanceof Error ? err.message : "未知错误"}`,
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "text-emerald-600 bg-emerald-100";
      case "warning":
        return "text-amber-600 bg-amber-100";
      case "banned":
        return "text-rose-600 bg-rose-100";
      case "inactive":
        return "text-slate-600 bg-slate-100";
      default:
        return "text-slate-600 bg-slate-100";
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case "low":
        return "text-emerald-600 bg-emerald-100";
      case "medium":
        return "text-amber-600 bg-amber-100";
      case "high":
        return "text-rose-600 bg-rose-100";
      default:
        return "text-slate-600 bg-slate-100";
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-slate-600">加载用户详情中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <div className="text-center">
          <AlertTriangle size={48} className="mx-auto text-amber-500" />
          <p className="mt-4 text-slate-600">{error}</p>
          <button
            onClick={() => router.back()}
            className="mt-6 rounded-md bg-indigo-600 px-4 py-2 text-white transition-colors hover:bg-indigo-700"
          >
            返回
          </button>
        </div>
      </div>
    );
  }

  if (!userDetail) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <div className="text-center">
          <Info size={48} className="mx-auto text-slate-400" />
          <p className="mt-4 text-slate-600">用户不存在</p>
          <button
            onClick={() => router.back()}
            className="mt-6 rounded-md bg-indigo-600 px-4 py-2 text-white transition-colors hover:bg-indigo-700"
          >
            返回
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* 顶部导航 */}
      <AdminHeader
        title="用户详情"
        subtitle={`查看用户 ${userDetail.nickname} 的详细信息`}
        showBackButton={true}
        backButtonText="返回用户列表"
        backButtonHref="/admin/users"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 左侧用户基本信息 */}
        <div className="space-y-6 lg:col-span-1">
          {/* 用户基本信息卡片 */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-4">
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white shadow-lg">
                  <img
                    src={getUserAvatar(
                      userDetail.avatar,
                      userDetail.id,
                      userDetail.username,
                    )}
                    alt={userDetail.nickname}
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
                <div
                  className={`absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white ${getStatusColor(userDetail.status)}`}
                >
                  <CheckCircle2 size={12} />
                </div>
              </div>

              <h2 className="mb-1 text-xl font-bold text-slate-900">
                {userDetail.nickname}
              </h2>
              <p className="mb-3 text-sm text-slate-500">
                @{userDetail.username}
              </p>

              <div
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(userDetail.status)} mb-3`}
              >
                {userDetail.status === "active"
                  ? "活跃"
                  : userDetail.status === "warning"
                    ? "警告"
                    : userDetail.status === "banned"
                      ? "封禁"
                      : "未活跃"}
              </div>

              <div
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${getRiskLevelColor(userDetail.riskLevel)} mb-6`}
              >
                风险等级:{" "}
                {userDetail.riskLevel === "low"
                  ? "低"
                  : userDetail.riskLevel === "medium"
                    ? "中"
                    : "高"}
              </div>

              <div className="w-full border-t border-slate-200 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-indigo-600">
                      {userDetail.level}
                    </p>
                    <p className="text-xs text-slate-500">等级</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-indigo-600">
                      {userDetail.points}
                    </p>
                    <p className="text-xs text-slate-500">积分</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 联系信息卡片 */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-bold text-slate-900">联系信息</h3>
            <div className="space-y-3">
              {userDetail.email && (
                <div className="flex items-center gap-3">
                  <Mail size={16} className="text-slate-400" />
                  <span className="text-sm text-slate-600">
                    {userDetail.email}
                  </span>
                </div>
              )}
              {userDetail.phone && (
                <div className="flex items-center gap-3">
                  <Phone size={16} className="text-slate-400" />
                  <span className="text-sm text-slate-600">
                    {userDetail.phone}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-3">
                <Calendar size={16} className="text-slate-400" />
                <span className="text-sm text-slate-600">
                  注册于 {userDetail.joined}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Clock size={16} className="text-slate-400" />
                <span className="text-sm text-slate-600">
                  最后活跃: {userDetail.lastActive}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 右侧详细信息 */}
        <div className="space-y-6 lg:col-span-2">
          {/* 统计信息卡片 */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-bold text-slate-900">统计信息</h3>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <div className="rounded-lg bg-slate-50 p-3 text-center">
                <div className="mx-auto mb-2 flex items-center justify-center">
                  <FileText size={20} className="text-blue-600" />
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {userDetail.stats.posts}
                </p>
                <p className="text-xs text-slate-500">帖子</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 text-center">
                <div className="mx-auto mb-2 flex items-center justify-center">
                  <Package size={20} className="text-amber-600" />
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {userDetail.stats.resources}
                </p>
                <p className="text-xs text-slate-500">资源</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 text-center">
                <div className="mx-auto mb-2 flex items-center justify-center">
                  <Download size={20} className="text-emerald-600" />
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {userDetail.stats.downloads}
                </p>
                <p className="text-xs text-slate-500">下载</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 text-center">
                <div className="mx-auto mb-2 flex items-center justify-center">
                  <Coins size={20} className="text-purple-600" />
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {userDetail.points}
                </p>
                <p className="text-xs text-slate-500">积分</p>
              </div>
            </div>
          </div>

          {/* 风险信息卡片 */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-bold text-slate-900">风险信息</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">风险评分</span>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-32 rounded-full bg-slate-200">
                    <div
                      className={`h-2 rounded-full ${userDetail.riskScore < 30 ? "bg-emerald-500" : userDetail.riskScore < 70 ? "bg-amber-500" : "bg-rose-500"}`}
                      style={{
                        width: `${Math.min(100, userDetail.riskScore)}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-slate-800">
                    {userDetail.riskScore}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-lg bg-slate-50 p-3 text-center">
                  <p className="text-2xl font-bold text-slate-900">
                    {userDetail.riskStats.anomalies}
                  </p>
                  <p className="text-xs text-slate-500">异常行为</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 text-center">
                  <p className="text-2xl font-bold text-slate-900">
                    {userDetail.riskStats.violations}
                  </p>
                  <p className="text-xs text-slate-500">违规记录</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 text-center">
                  <p className="text-2xl font-bold text-slate-900">
                    {userDetail.riskStats.reports}
                  </p>
                  <p className="text-xs text-slate-500">被举报</p>
                </div>
              </div>
            </div>
          </div>

          {/* 标签信息卡片 */}
          {userDetail.tags && userDetail.tags.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-bold text-slate-900">
                用户标签
              </h3>
              <div className="flex flex-wrap gap-2">
                {userDetail.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 操作按钮 */}
          <div className="flex gap-3">
            <button
              onClick={() => {
                // 编辑用户
                router.push(`/admin/users?edit=${userDetail.id}`);
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-white transition-colors hover:bg-indigo-700"
            >
              <Edit3 size={16} />
              编辑用户
            </button>
            <button
              onClick={() => {
                // 重置密码
                if (confirm(`确定要重置 ${userDetail.nickname} 的密码吗？`)) {
                  // 实现重置密码逻辑
                  alert("密码重置功能开发中");
                }
              }}
              className="flex items-center justify-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-white transition-colors hover:bg-amber-700"
            >
              <Shield size={16} />
              重置密码
            </button>
            <button
              onClick={() => {
                // 删除用户
                if (
                  confirm(
                    `确定要删除 ${userDetail.nickname} 吗？此操作不可恢复。`,
                  )
                ) {
                  // 实现删除用户逻辑
                  alert("删除用户功能开发中");
                }
              }}
              className="flex items-center justify-center gap-2 rounded-md bg-rose-600 px-4 py-2 text-white transition-colors hover:bg-rose-700"
            >
              <Trash2 size={16} />
              删除
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
