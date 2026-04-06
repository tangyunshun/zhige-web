"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Megaphone,
  Plus,
  Edit2,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  Calendar,
  Search,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Send,
  Save,
  X,
} from "lucide-react";
import { useAdmin } from '@/app/admin/components/AdminContext';
import AdminHeader from '@/app/admin/components/AdminHeader';
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface Announcement {
  id: string;
  title: string;
  content: string;
  type: "system" | "activity" | "maintenance";
  status: "draft" | "published" | "expired";
  priority: "low" | "normal" | "high";
  startTime: string;
  endTime?: string;
  author: string;
  views: number;
  createdAt: string;
  publishedAt?: string;
}

export default function AnnouncementsPage() {
  const router = useRouter();
  const { user } = useAdmin();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] =
    useState<Announcement | null>(null);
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
    type: "system" as "system" | "activity" | "maintenance",
    priority: "normal" as "low" | "normal" | "high",
    startTime: "",
    endTime: "",
  });

  useEffect(() => {
    fetchAnnouncements();
  }, [currentPage, filterStatus, filterType, searchQuery]);

  const fetchAnnouncements = async () => {
    try {
      setIsLoading(true);
      // 模拟API调用
      const mockAnnouncements: Announcement[] = [
        {
          id: "1",
          title: "平台系统升级通知",
          content:
            "为了提供更好的服务，我们将于今晚22:00-24:00进行系统升级维护...",
          type: "maintenance",
          status: "published",
          priority: "high",
          startTime: "2024-03-01 22:00",
          endTime: "2024-03-01 24:00",
          author: "系统管理员",
          views: 12580,
          createdAt: "2024-03-01 10:00",
          publishedAt: "2024-03-01 10:00",
        },
        {
          id: "2",
          title: "新功能上线：会员等级系统",
          content: "我们很高兴地宣布，全新的会员等级系统正式上线...",
          type: "system",
          status: "published",
          priority: "normal",
          startTime: "2024-03-01 00:00",
          author: "产品团队",
          views: 8560,
          createdAt: "2024-02-28 15:00",
          publishedAt: "2024-03-01 00:00",
        },
        {
          id: "3",
          title: "春节活动：分享赢好礼",
          content: "春节期间分享资源即可获得积分奖励...",
          type: "activity",
          status: "published",
          priority: "high",
          startTime: "2024-02-10 00:00",
          endTime: "2024-02-17 23:59",
          author: "运营团队",
          views: 15230,
          createdAt: "2024-02-05 10:00",
          publishedAt: "2024-02-10 00:00",
        },
        {
          id: "4",
          title: "创作者激励计划",
          content: "为鼓励优质内容创作，我们推出了创作者激励计划...",
          type: "activity",
          status: "draft",
          priority: "normal",
          startTime: "2024-03-15 00:00",
          author: "运营团队",
          views: 0,
          createdAt: "2024-03-05 14:00",
        },
      ];
      setAnnouncements(mockAnnouncements);
      setTotalPages(5);
    } catch (error) {
      console.error("获取公告列表失败:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "system":
        return (
          <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700">
            系统通知
          </span>
        );
      case "activity":
        return (
          <span className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-700">
            活动公告
          </span>
        );
      case "maintenance":
        return (
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
            维护通知
          </span>
        );
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "published":
        return (
          <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
            <CheckCircle size={12} />
            已发布
          </span>
        );
      case "draft":
        return (
          <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            <Save size={12} />
            草稿
          </span>
        );
      case "expired":
        return (
          <span className="flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-medium text-rose-700">
            <XCircle size={12} />
            已过期
          </span>
        );
      default:
        return null;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return (
          <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-medium text-rose-700">
            高优先级
          </span>
        );
      case "normal":
        return (
          <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700">
            普通
          </span>
        );
      case "low":
        return (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            低优先级
          </span>
        );
      default:
        return null;
    }
  };

  const handleSave = async (publish: boolean = false) => {
    console.log("保存公告:", form, "发布:", publish);
    setShowModal(false);
    setEditingAnnouncement(null);
    setForm({
      title: "",
      content: "",
      type: "system",
      priority: "normal",
      startTime: "",
      endTime: "",
    });
  };

  const handleDelete = (id: string) => {
    setConfirmDialog({
      isOpen: true,
      title: "删除公告",
      message: "确定要删除此公告吗？",
      onConfirm: async () => {
        console.log("删除公告:", id);
        setConfirmDialog(null);
      },
      type: "danger",
    });
  };

  return (
    <div className="w-full space-y-6">
      <AdminHeader
        title="全局公告发布"
        subtitle="管理平台公告，及时向用户传达重要信息"
        isLoading={isLoading}
      />

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">已发布公告</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">24</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
              <CheckCircle className="text-emerald-600" size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">草稿箱</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">8</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
              <Save className="text-slate-600" size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">总阅读量</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">125.8K</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100">
              <Eye className="text-indigo-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* 公告列表 */}
      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">公告列表</h2>
            <p className="text-sm text-slate-500">管理所有平台公告</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="搜索公告..."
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
              <option value="system">系统通知</option>
              <option value="activity">活动公告</option>
              <option value="maintenance">维护通知</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">全部状态</option>
              <option value="published">已发布</option>
              <option value="draft">草稿</option>
              <option value="expired">已过期</option>
            </select>
            <button
              onClick={() => {
                setEditingAnnouncement(null);
                setForm({
                  title: "",
                  content: "",
                  type: "system",
                  priority: "normal",
                  startTime: "",
                  endTime: "",
                });
                setShowModal(true);
              }}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus size={18} />
              发布公告
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  公告标题
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  类型
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  优先级
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  状态
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  发布时间
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  阅读量
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {announcements.map((announcement) => (
                <tr
                  key={announcement.id}
                  className="border-b border-slate-50 hover:bg-slate-50"
                >
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-slate-900">
                        {announcement.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        by {announcement.author}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    {getTypeBadge(announcement.type)}
                  </td>
                  <td className="px-4 py-4">
                    {getPriorityBadge(announcement.priority)}
                  </td>
                  <td className="px-4 py-4">
                    {getStatusBadge(announcement.status)}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {announcement.publishedAt || "-"}
                  </td>
                  <td className="px-4 py-4">
                    <span className="font-medium text-slate-900">
                      {announcement.views.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingAnnouncement(announcement);
                          setForm({
                            title: announcement.title,
                            content: announcement.content,
                            type: announcement.type,
                            priority: announcement.priority,
                            startTime: announcement.startTime,
                            endTime: announcement.endTime || "",
                          });
                          setShowModal(true);
                        }}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                        title="编辑"
                      >
                        <Edit2 size={16} />
                      </button>
                      {announcement.status === "draft" && (
                        <button
                          onClick={() => handleSave(true)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-emerald-600"
                          title="发布"
                        >
                          <Send size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(announcement.id)}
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
            共 {announcements.length} 条记录，第 {currentPage}/{totalPages} 页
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
                {editingAnnouncement ? "编辑公告" : "发布公告"}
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
                  公告标题
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="请输入公告标题"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    公告类型
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({ ...form, type: e.target.value as any })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="system">系统通知</option>
                    <option value="activity">活动公告</option>
                    <option value="maintenance">维护通知</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    优先级
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({ ...form, priority: e.target.value as any })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="low">低</option>
                    <option value="normal">普通</option>
                    <option value="high">高</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  公告内容
                </label>
                <textarea
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  rows={6}
                  placeholder="请输入公告内容"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    开始时间
                  </label>
                  <input
                    type="datetime-local"
                    value={form.startTime}
                    onChange={(e) =>
                      setForm({ ...form, startTime: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    结束时间（可选）
                  </label>
                  <input
                    type="datetime-local"
                    value={form.endTime}
                    onChange={(e) =>
                      setForm({ ...form, endTime: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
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
                立即发布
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
