"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Image,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Calendar,
  Search,
  ChevronLeft,
  ChevronRight,
  Upload,
  Link,
  Target,
  Save,
  X,
  ExternalLink,
} from "lucide-react";
import { useAdmin } from '@/app/admin/components/AdminContext';
import AdminHeader from '@/app/admin/components/AdminHeader';
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface Banner {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl: string;
  position: "home" | "vip" | "creator";
  status: "active" | "inactive";
  sortOrder: number;
  startTime?: string;
  endTime?: string;
  views: number;
  clicks: number;
  createdAt: string;
  author: string;
}

export default function BannersPage() {
  const router = useRouter();
  const { user } = useAdmin();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPosition, setFilterPosition] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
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
    imageUrl: "",
    linkUrl: "",
    position: "home" as "home" | "vip" | "creator",
    startTime: "",
    endTime: "",
  });

  useEffect(() => {
    fetchBanners();
  }, [currentPage, filterStatus, filterPosition, searchQuery]);

  const fetchBanners = async () => {
    try {
      setIsLoading(true);
      // 模拟API调用
      const mockBanners: Banner[] = [
        {
          id: "1",
          title: "会员限时优惠",
          imageUrl:
            "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=400&fit=crop",
          linkUrl: "/vip",
          position: "home",
          status: "active",
          sortOrder: 1,
          startTime: "2024-03-01",
          endTime: "2024-03-31",
          views: 12580,
          clicks: 856,
          createdAt: "2024-03-01 10:00",
          author: "运营团队",
        },
        {
          id: "2",
          title: "创作者激励计划",
          imageUrl:
            "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=400&fit=crop",
          linkUrl: "/creator",
          position: "home",
          status: "active",
          sortOrder: 2,
          startTime: "2024-03-01",
          views: 9860,
          clicks: 642,
          createdAt: "2024-03-01 11:00",
          author: "运营团队",
        },
        {
          id: "3",
          title: "新功能上线",
          imageUrl:
            "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop",
          linkUrl: "/announcement/new-features",
          position: "home",
          status: "inactive",
          sortOrder: 3,
          views: 0,
          clicks: 0,
          createdAt: "2024-02-28 15:00",
          author: "产品团队",
        },
        {
          id: "4",
          title: "VIP专属活动",
          imageUrl:
            "https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=800&h=400&fit=crop",
          linkUrl: "/vip/events",
          position: "vip",
          status: "active",
          sortOrder: 1,
          startTime: "2024-03-05",
          endTime: "2024-03-20",
          views: 2250,
          clicks: 180,
          createdAt: "2024-03-05 09:00",
          author: "运营团队",
        },
      ];
      setBanners(mockBanners);
      setTotalPages(3);
    } catch (error) {
      console.error("获取轮播图列表失败:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPositionBadge = (position: string) => {
    switch (position) {
      case "home":
        return (
          <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-medium text-indigo-700">
            首页
          </span>
        );
      case "vip":
        return (
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
            会员页
          </span>
        );
      case "creator":
        return (
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
            创作者页
          </span>
        );
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
            <Eye size={12} />
            显示中
          </span>
        );
      case "inactive":
        return (
          <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            <EyeOff size={12} />
            已隐藏
          </span>
        );
      default:
        return null;
    }
  };

  const handleSave = async () => {
    console.log("保存轮播图:", form);
    setShowModal(false);
    setEditingBanner(null);
    setForm({
      title: "",
      imageUrl: "",
      linkUrl: "",
      position: "home",
      startTime: "",
      endTime: "",
    });
  };

  const handleDelete = (id: string) => {
    setConfirmDialog({
      isOpen: true,
      title: "删除轮播图",
      message: "确定要删除此轮播图吗？",
      onConfirm: async () => {
        console.log("删除轮播图:", id);
        setConfirmDialog(null);
      },
      type: "danger",
    });
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    console.log("切换状态:", id, currentStatus);
  };

  const handleMoveOrder = async (id: string, direction: "up" | "down") => {
    console.log("移动顺序:", id, direction);
  };

  return (
    <div className="w-full space-y-6">
      <AdminHeader
        title="轮播图管理"
        subtitle="管理首页及各页面的轮播图展示"
        isLoading={isLoading}
      />

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">轮播图总数</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">12</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100">
              <Image className="text-indigo-600" size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">显示中</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">8</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
              <Eye className="text-emerald-600" size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">总曝光量</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">125.8K</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
              <Target className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">总点击量</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">8.5K</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
              <ExternalLink className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* 轮播图列表 */}
      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">轮播图列表</h2>
            <p className="text-sm text-slate-500">管理所有轮播图</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="搜索轮播图..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <select
              value={filterPosition}
              onChange={(e) => setFilterPosition(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">全部位置</option>
              <option value="home">首页</option>
              <option value="vip">会员页</option>
              <option value="creator">创作者页</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">全部状态</option>
              <option value="active">显示中</option>
              <option value="inactive">已隐藏</option>
            </select>
            <button
              onClick={() => {
                setEditingBanner(null);
                setForm({
                  title: "",
                  imageUrl: "",
                  linkUrl: "",
                  position: "home",
                  startTime: "",
                  endTime: "",
                });
                setShowModal(true);
              }}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus size={18} />
              添加轮播图
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  排序
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  轮播图
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  标题
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  位置
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  状态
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
              {banners.map((banner) => (
                <tr
                  key={banner.id}
                  className="border-b border-slate-50 hover:bg-slate-50"
                >
                  <td className="px-4 py-4">
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => handleMoveOrder(banner.id, "up")}
                        className="rounded p-1 text-slate-400 hover:bg-slate-200"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <span className="text-center text-sm font-medium text-slate-700">
                        {banner.sortOrder}
                      </span>
                      <button
                        onClick={() => handleMoveOrder(banner.id, "down")}
                        className="rounded p-1 text-slate-400 hover:bg-slate-200"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="h-16 w-32 overflow-hidden rounded-lg bg-slate-100">
                      <img
                        src={banner.imageUrl}
                        alt={banner.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-slate-900">
                        {banner.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        by {banner.author}
                      </p>
                      {banner.linkUrl && (
                        <a
                          href={banner.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 flex items-center gap-1 text-xs text-indigo-600 hover:underline"
                        >
                          <Link size={12} />
                          {banner.linkUrl}
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    {getPositionBadge(banner.position)}
                  </td>
                  <td className="px-4 py-4">{getStatusBadge(banner.status)}</td>
                  <td className="px-4 py-4">
                    <div className="text-sm text-slate-600">
                      <p>曝光: {banner.views.toLocaleString()}</p>
                      <p>点击: {banner.clicks.toLocaleString()}</p>
                      <p className="text-xs text-slate-500">
                        点击率:{" "}
                        {banner.views > 0
                          ? ((banner.clicks / banner.views) * 100).toFixed(1)
                          : 0}
                        %
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          handleToggleStatus(banner.id, banner.status)
                        }
                        className={`rounded-lg p-2 ${
                          banner.status === "active"
                            ? "text-emerald-600 hover:bg-emerald-50"
                            : "text-slate-400 hover:bg-slate-100"
                        }`}
                        title={banner.status === "active" ? "隐藏" : "显示"}
                      >
                        {banner.status === "active" ? (
                          <Eye size={16} />
                        ) : (
                          <EyeOff size={16} />
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setEditingBanner(banner);
                          setForm({
                            title: banner.title,
                            imageUrl: banner.imageUrl,
                            linkUrl: banner.linkUrl,
                            position: banner.position,
                            startTime: banner.startTime || "",
                            endTime: banner.endTime || "",
                          });
                          setShowModal(true);
                        }}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                        title="编辑"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(banner.id)}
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
            共 {banners.length} 条记录，第 {currentPage}/{totalPages} 页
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
                {editingBanner ? "编辑轮播图" : "添加轮播图"}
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
                  轮播图标题
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="请输入轮播图标题"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  轮播图片
                </label>
                <div className="flex gap-4">
                  {form.imageUrl && (
                    <div className="h-24 w-48 overflow-hidden rounded-lg bg-slate-100">
                      <img
                        src={form.imageUrl}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex h-24 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50">
                      <div className="text-center">
                        <Upload className="mx-auto h-8 w-8 text-slate-400" />
                        <p className="mt-1 text-xs text-slate-500">
                          点击上传图片
                        </p>
                        <p className="text-xs text-slate-400">
                          推荐尺寸: 1200 x 400
                        </p>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={form.imageUrl}
                      onChange={(e) =>
                        setForm({ ...form, imageUrl: e.target.value })
                      }
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      placeholder="或输入图片URL"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    展示位置
                  </label>
                  <select
                    value={form.position}
                    onChange={(e) =>
                      setForm({ ...form, position: e.target.value as any })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="home">首页</option>
                    <option value="vip">会员页</option>
                    <option value="creator">创作者页</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    跳转链接
                  </label>
                  <input
                    type="text"
                    value={form.linkUrl}
                    onChange={(e) =>
                      setForm({ ...form, linkUrl: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    placeholder="https://..."
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    开始时间（可选）
                  </label>
                  <input
                    type="date"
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
                    type="date"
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
                onClick={handleSave}
                className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                {editingBanner ? "保存修改" : "立即添加"}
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
