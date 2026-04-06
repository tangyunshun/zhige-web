"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Send,
  Plus,
  Users,
  Target,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  Eye,
  BarChart3,
  Save,
  X,
} from "lucide-react";
import { useAdmin } from '@/app/admin/components/AdminContext';
import AdminHeader from '@/app/admin/components/AdminHeader';
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface Notification {
  id: string;
  title: string;
  content: string;
  type: "system" | "marketing" | "reminder";
  targetType: "all" | "users" | "vip" | "creators";
  status: "draft" | "scheduled" | "sent" | "cancelled";
  scheduledTime?: string;
  sentTime?: string;
  recipientCount: number;
  readCount: number;
  clickCount: number;
  createdAt: string;
  author: string;
}

export default function NotificationsPage() {
  const router = useRouter();
  const { user } = useAdmin();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingNotification, setEditingNotification] =
    useState<Notification | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type?: "danger" | "warning" | "info";
  } | null>(null);

  // 表单状态
  const [form, setForm] = useState({
    title: "",
    content: "",
    type: "system" as "system" | "marketing" | "reminder",
    targetType: "all" as "all" | "users" | "vip" | "creators",
    scheduledTime: "",
  });

  useEffect(() => {
    fetchNotifications();
  }, [currentPage, filterStatus, filterType, searchQuery]);

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      // 模拟API调用
      const mockNotifications: Notification[] = [
        {
          id: "1",
          title: "系统维护通知",
          content: "平台将于今晚22:00-24:00进行系统维护...",
          type: "system",
          targetType: "all",
          status: "sent",
          sentTime: "2024-03-01 10:00",
          recipientCount: 12580,
          readCount: 8560,
          clickCount: 2340,
          createdAt: "2024-03-01 09:00",
          author: "系统管理员",
        },
        {
          id: "2",
          title: "会员专属福利",
          content: "尊敬的会员用户，您有一份专属福利待领取...",
          type: "marketing",
          targetType: "vip",
          status: "scheduled",
          scheduledTime: "2024-03-02 10:00",
          recipientCount: 2250,
          readCount: 0,
          clickCount: 0,
          createdAt: "2024-03-01 15:00",
          author: "运营团队",
        },
        {
          id: "3",
          title: "创作者激励计划",
          content: "亲爱的创作者，新的激励计划已上线...",
          type: "marketing",
          targetType: "creators",
          status: "draft",
          recipientCount: 0,
          readCount: 0,
          clickCount: 0,
          createdAt: "2024-03-01 16:00",
          author: "运营团队",
        },
        {
          id: "4",
          title: "资源审核提醒",
          content: "您上传的资源有新的审核状态更新...",
          type: "reminder",
          targetType: "users",
          status: "sent",
          sentTime: "2024-02-28 14:30",
          recipientCount: 580,
          readCount: 420,
          clickCount: 180,
          createdAt: "2024-02-28 14:00",
          author: "系统",
        },
      ];
      setNotifications(mockNotifications);
      setTotalPages(5);
    } catch (error) {
      console.error("获取消息列表失败:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "system":
        return (
          <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700">
            系统消息
          </span>
        );
      case "marketing":
        return (
          <span className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-700">
            营销推送
          </span>
        );
      case "reminder":
        return (
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
            提醒通知
          </span>
        );
      default:
        return null;
    }
  };

  const getTargetBadge = (targetType: string) => {
    switch (targetType) {
      case "all":
        return (
          <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-medium text-indigo-700">
            全部用户
          </span>
        );
      case "users":
        return (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            普通用户
          </span>
        );
      case "vip":
        return (
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
            会员用户
          </span>
        );
      case "creators":
        return (
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
            创作者
          </span>
        );
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "sent":
        return (
          <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
            <CheckCircle size={12} />
            已发送
          </span>
        );
      case "scheduled":
        return (
          <span className="flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700">
            <Clock size={12} />
            待发送
          </span>
        );
      case "draft":
        return (
          <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            <Save size={12} />
            草稿
          </span>
        );
      case "cancelled":
        return (
          <span className="flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-medium text-rose-700">
            <XCircle size={12} />
            已取消
          </span>
        );
      default:
        return null;
    }
  };

  const handleSave = async (sendNow: boolean = false) => {
    console.log("保存消息:", form, "立即发送:", sendNow);
    setShowModal(false);
    setEditingNotification(null);
    setForm({
      title: "",
      content: "",
      type: "system",
      targetType: "all",
      scheduledTime: "",
    });
  };

  const handleDelete = (id: string) => {
    setConfirmDialog({
      isOpen: true,
      title: "删除消息",
      message: "确定要删除此消息吗？",
      onConfirm: async () => {
        console.log("删除消息:", id);
        setConfirmDialog(null);
      },
      type: "danger",
    });
  };

  return (
    <div className="w-full space-y-6">
      <AdminHeader
        title="消息推送管理"
        subtitle="管理平台消息推送，精准触达目标用户"
        isLoading={isLoading}
      />

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">今日发送</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">1,256</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100">
              <Send className="text-indigo-600" size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">送达率</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">98.5%</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
              <CheckCircle className="text-emerald-600" size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">打开率</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">68.2%</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
              <Eye className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">点击率</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">28.6%</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
              <BarChart3 className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* 消息列表 */}
      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">消息列表</h2>
            <p className="text-sm text-slate-500">管理所有消息推送</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="搜索消息..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">全部类型</option>
              <option value="system">系统消息</option>
              <option value="marketing">营销推送</option>
              <option value="reminder">提醒通知</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">全部状态</option>
              <option value="sent">已发送</option>
              <option value="scheduled">待发送</option>
              <option value="draft">草稿</option>
            </select>
            <button
              onClick={() => {
                setEditingNotification(null);
                setForm({
                  title: "",
                  content: "",
                  type: "system",
                  targetType: "all",
                  scheduledTime: "",
                });
                setShowModal(true);
              }}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus size={18} />
              新建推送
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  消息标题
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  类型
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  目标用户
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  状态
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  发送时间
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  数据
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {notifications.map((notification) => (
                <tr
                  key={notification.id}
                  className="border-b border-slate-50 hover:bg-slate-50"
                >
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-slate-900">
                        {notification.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        by {notification.author}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    {getTypeBadge(notification.type)}
                  </td>
                  <td className="px-4 py-4">
                    {getTargetBadge(notification.targetType)}
                  </td>
                  <td className="px-4 py-4">
                    {getStatusBadge(notification.status)}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {notification.sentTime || notification.scheduledTime || "-"}
                  </td>
                  <td className="px-4 py-4">
                    {notification.status === "sent" ? (
                      <div className="text-sm text-slate-600">
                        <p>
                          送达: {notification.recipientCount.toLocaleString()}
                        </p>
                        <p>打开: {notification.readCount.toLocaleString()}</p>
                        <p>点击: {notification.clickCount.toLocaleString()}</p>
                      </div>
                    ) : (
                      <span className="text-sm text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingNotification(notification);
                          setForm({
                            title: notification.title,
                            content: notification.content,
                            type: notification.type,
                            targetType: notification.targetType,
                            scheduledTime: notification.scheduledTime || "",
                          });
                          setShowModal(true);
                        }}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                        title="编辑"
                      >
                        <Edit2 size={16} />
                      </button>
                      {notification.status === "draft" && (
                        <button
                          onClick={() => handleSave(true)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-emerald-600"
                          title="发送"
                        >
                          <Send size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(notification.id)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                        title="删除"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 分页 */}
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            共 {notifications.length} 条记录，第 {currentPage}/{totalPages} 页
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <ChevronLeft size={16} />
              上一页
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              下一页
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* 编辑弹窗 */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingNotification ? "编辑消息" : "新建推送"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  消息标题
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="请输入消息标题"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    消息类型
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({ ...form, type: e.target.value as any })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="system">系统消息</option>
                    <option value="marketing">营销推送</option>
                    <option value="reminder">提醒通知</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    目标用户
                  </label>
                  <select
                    value={form.targetType}
                    onChange={(e) =>
                      setForm({ ...form, targetType: e.target.value as any })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="all">全部用户</option>
                    <option value="users">普通用户</option>
                    <option value="vip">会员用户</option>
                    <option value="creators">创作者</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  消息内容
                </label>
                <textarea
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  rows={4}
                  placeholder="请输入消息内容"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  定时发送（可选）
                </label>
                <input
                  type="datetime-local"
                  value={form.scheduledTime}
                  onChange={(e) =>
                    setForm({ ...form, scheduledTime: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={() => handleSave(false)}
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                保存草稿
              </button>
              <button
                onClick={() => handleSave(true)}
                className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                {form.scheduledTime ? "定时发送" : "立即发送"}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDialog && (
        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          title={confirmDialog.title}
          message={confirmDialog.message}
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => setConfirmDialog(null)}
          type={confirmDialog.type}
        />
      )}
    </div>
  );
}
