"use client";

import React, { useState } from "react";
import {
  Shield,
  Plus,
  Search,
  X,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  FileText,
  Upload,
  Download,
  Filter,
  Clock,
  BarChart3,
  TrendingUp,
  Ban,
  Eye,
  Settings,
  RefreshCw,
} from "lucide-react";

interface SensitiveWord {
  id: string;
  word: string;
  category: "political" | "porn" | "violence" | "fraud" | "abuse" | "custom";
  level: "high" | "medium" | "low";
  status: "active" | "disabled";
  matchMode: "exact" | "fuzzy" | "regex";
  createdAt: string;
  updatedAt: string;
  hitCount: number;
  description?: string;
  replacement?: string;
}

const categories = [
  {
    id: "political",
    label: "政治敏感",
    icon: Shield,
    color: "text-rose-600",
    bgColor: "bg-rose-100",
  },
  {
    id: "porn",
    label: "色情低俗",
    icon: AlertCircle,
    color: "text-violet-600",
    bgColor: "bg-violet-100",
  },
  {
    id: "violence",
    label: "暴力恐怖",
    icon: AlertTriangle,
    color: "text-red-600",
    bgColor: "bg-red-100",
  },
  {
    id: "fraud",
    label: "诈骗欺诈",
    icon: Ban,
    color: "text-amber-600",
    bgColor: "bg-amber-100",
  },
  {
    id: "abuse",
    label: "人身攻击",
    icon: AlertCircle,
    color: "text-orange-600",
    bgColor: "bg-orange-100",
  },
  {
    id: "custom",
    label: "自定义",
    icon: Settings,
    color: "text-indigo-600",
    bgColor: "bg-indigo-100",
  },
];

const initialWords: SensitiveWord[] = [
  {
    id: "SW-001",
    word: "法轮功",
    category: "political",
    level: "high",
    status: "active",
    matchMode: "exact",
    createdAt: "2026-01-15",
    updatedAt: "2026-03-06",
    hitCount: 128,
    description: "邪教组织",
    replacement: "***",
  },
  {
    id: "SW-002",
    word: "赌博网站",
    category: "fraud",
    level: "high",
    status: "active",
    matchMode: "fuzzy",
    createdAt: "2026-01-20",
    updatedAt: "2026-03-05",
    hitCount: 86,
    replacement: "***",
  },
  {
    id: "SW-003",
    word: "色情",
    category: "porn",
    level: "medium",
    status: "active",
    matchMode: "fuzzy",
    createdAt: "2026-02-01",
    updatedAt: "2026-03-04",
    hitCount: 245,
    replacement: "**",
  },
  {
    id: "SW-004",
    word: "傻逼",
    category: "abuse",
    level: "medium",
    status: "active",
    matchMode: "exact",
    createdAt: "2026-02-10",
    updatedAt: "2026-03-03",
    hitCount: 567,
    replacement: "**",
  },
  {
    id: "SW-005",
    word: "杀了你",
    category: "violence",
    level: "high",
    status: "active",
    matchMode: "exact",
    createdAt: "2026-02-15",
    updatedAt: "2026-03-02",
    hitCount: 34,
    replacement: "***",
  },
  {
    id: "SW-006",
    word: "刷单兼职",
    category: "fraud",
    level: "medium",
    status: "active",
    matchMode: "fuzzy",
    createdAt: "2026-02-20",
    updatedAt: "2026-03-01",
    hitCount: 189,
    replacement: "****",
  },
];

export default function SensitiveWordsPage() {
  const [words, setWords] = useState<SensitiveWord[]>(initialWords);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedWord, setSelectedWord] = useState<SensitiveWord | null>(null);
  const [toast, setToast] = useState({
    show: false,
    msg: "",
    type: "success" as "success" | "error",
  });

  const [formData, setFormData] = useState({
    word: "",
    category: "custom" as
      | "political"
      | "porn"
      | "violence"
      | "fraud"
      | "abuse"
      | "custom",
    level: "medium" as "high" | "medium" | "low",
    matchMode: "fuzzy" as "exact" | "fuzzy" | "regex",
    description: "",
    replacement: "***",
  });

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const handleAdd = () => {
    if (!formData.word.trim()) {
      showToast("请输入敏感词", "error");
      return;
    }
    const newWord: SensitiveWord = {
      id: `SW-${String(words.length + 1).padStart(3, "0")}`,
      word: formData.word,
      category: formData.category as any,
      level: formData.level as any,
      status: "active",
      matchMode: formData.matchMode as any,
      createdAt: new Date().toISOString().split("T")[0],
      updatedAt: new Date().toISOString().split("T")[0],
      hitCount: 0,
      description: formData.description,
      replacement: formData.replacement,
    };
    setWords([newWord, ...words]);
    setShowAddModal(false);
    setFormData({
      word: "",
      category: "custom",
      level: "medium",
      matchMode: "fuzzy",
      description: "",
      replacement: "***",
    });
    showToast("敏感词添加成功");
  };

  const handleEdit = () => {
    if (!selectedWord || !formData.word.trim()) {
      showToast("请输入敏感词", "error");
      return;
    }
    setWords(
      words.map((w) =>
        w.id === selectedWord.id
          ? {
              ...w,
              ...formData,
              updatedAt: new Date().toISOString().split("T")[0],
            }
          : w,
      ),
    );
    setShowEditModal(false);
    setSelectedWord(null);
    showToast("敏感词更新成功");
  };

  const handleDelete = (id: string) => {
    setWords(words.filter((w) => w.id !== id));
    showToast("敏感词已删除");
  };

  const handleToggleStatus = (id: string) => {
    setWords(
      words.map((w) =>
        w.id === id
          ? { ...w, status: w.status === "active" ? "disabled" : "active" }
          : w,
      ),
    );
    showToast("状态已更新");
  };

  const openEditModal = (word: SensitiveWord) => {
    setSelectedWord(word);
    setFormData({
      word: word.word,
      category: word.category,
      level: word.level,
      matchMode: word.matchMode,
      description: word.description || "",
      replacement: word.replacement || "***",
    });
    setShowEditModal(true);
  };

  const filteredWords = words.filter((w) => {
    const matchCategory =
      activeCategory === "all" || w.category === activeCategory;
    const matchSearch = w.word
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const totalWords = words.length;
  const activeWords = words.filter((w) => w.status === "active").length;
  const totalHits = words.reduce((sum, w) => sum + w.hitCount, 0);

  const getCategoryInfo = (id: string) =>
    categories.find((c) => c.id === id) || categories[5];

  const getLevelBadge = (level: string) => {
    switch (level) {
      case "high":
        return { label: "高危", bg: "bg-rose-100", text: "text-rose-600" };
      case "medium":
        return { label: "中危", bg: "bg-amber-100", text: "text-amber-600" };
      case "low":
        return { label: "低危", bg: "bg-slate-100", text: "text-slate-600" };
      default:
        return { label: level, bg: "bg-slate-100", text: "text-slate-600" };
    }
  };

  const getMatchModeLabel = (mode: string) => {
    const labels: Record<string, string> = {
      exact: "精确匹配",
      fuzzy: "模糊匹配",
      regex: "正则匹配",
    };
    return labels[mode] || mode;
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F8FAFC] p-4 pb-24 font-sans text-slate-800 md:p-6 lg:p-8">
      {/* Toast */}
      {toast.show && (
        <div
          className={`fixed right-4 top-4 z-50 flex items-center gap-2 rounded-lg px-4 py-3 shadow-lg ${
            toast.type === "success" ? "bg-emerald-500" : "bg-red-500"
          } text-white`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={16} />
          ) : (
            <AlertTriangle size={16} />
          )}
          <span className="text-sm font-medium">{toast.msg}</span>
        </div>
      )}

      {/* 页面头部 */}
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-xl font-bold text-slate-800">敏感词库</h1>
          <p className="mt-1 text-sm text-slate-500">
            管理平台敏感词，自动过滤违规内容
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <Download size={16} /> 导出
          </button>
          <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <Upload size={16} /> 导入
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus size={16} /> 添加敏感词
          </button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
              <Shield size={20} className="text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {totalWords}
              </div>
              <div className="text-xs text-slate-500">敏感词总数</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
              <CheckCircle2 size={20} className="text-emerald-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {activeWords}
              </div>
              <div className="text-xs text-slate-500">已启用</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100">
              <AlertTriangle size={20} className="text-rose-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {totalWords - activeWords}
              </div>
              <div className="text-xs text-slate-500">已禁用</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100">
              <BarChart3 size={20} className="text-violet-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {totalHits}
              </div>
              <div className="text-xs text-slate-500">拦截次数</div>
            </div>
          </div>
        </div>
      </div>

      {/* 分类筛选 */}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={() => setActiveCategory("all")}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeCategory === "all" ? "bg-indigo-600 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
        >
          全部 ({totalWords})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeCategory === cat.id ? "bg-indigo-600 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
          >
            <cat.icon size={14} />
            {cat.label} ({words.filter((w) => w.category === cat.id).length})
          </button>
        ))}
      </div>

      {/* 搜索 */}
      <div className="mb-4 flex items-center gap-3">
        <div className="relative max-w-xs flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索敏感词..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* 列表 */}
      <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filteredWords.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <Shield size={32} className="mb-2 text-slate-300" />
            <p className="text-sm text-slate-400">暂无敏感词</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {filteredWords.map((word) => {
              const categoryInfo = getCategoryInfo(word.category);
              const levelBadge = getLevelBadge(word.level);
              return (
                <div
                  key={word.id}
                  className="group flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-slate-50/60 md:flex-row md:items-center"
                >
                  <div className="flex flex-1 items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${categoryInfo.bgColor}`}
                    >
                      <categoryInfo.icon
                        size={18}
                        className={categoryInfo.color}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-medium text-slate-800">
                          {word.word}
                        </h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${levelBadge.bg} ${levelBadge.text}`}
                        >
                          {levelBadge.label}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${word.status === "active" ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-600"}`}
                        >
                          {word.status === "active" ? "已启用" : "已禁用"}
                        </span>
                      </div>
                      <div className="mb-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                        <span>{categoryInfo.label}</span>
                        <span>·</span>
                        <span>{getMatchModeLabel(word.matchMode)}</span>
                        <span>·</span>
                        <span>替换为: {word.replacement}</span>
                      </div>
                      {word.description && (
                        <p className="text-xs text-slate-600">
                          {word.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right text-[10px] text-slate-400">
                      <p>命中: {word.hitCount}次</p>
                      <p>更新: {word.updatedAt}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleToggleStatus(word.id)}
                        className={`rounded-lg px-2 py-1.5 text-sm font-medium ${word.status === "active" ? "text-amber-600 hover:bg-amber-50" : "text-emerald-600 hover:bg-emerald-50"}`}
                      >
                        {word.status === "active" ? "禁用" : "启用"}
                      </button>
                      <button
                        onClick={() => openEditModal(word)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(word.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 添加/编辑弹窗 */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="shrink-0 border-b border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-800">
                  {showAddModal ? "添加敏感词" : "编辑敏感词"}
                </h3>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setShowEditModal(false);
                  }}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  敏感词
                </label>
                <input
                  type="text"
                  value={formData.word}
                  onChange={(e) =>
                    setFormData({ ...formData, word: e.target.value })
                  }
                  placeholder="请输入敏感词"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    分类
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        category: e.target.value as
                          | "political"
                          | "porn"
                          | "violence"
                          | "fraud"
                          | "abuse"
                          | "custom",
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    危险等级
                  </label>
                  <select
                    value={formData.level}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        level: e.target.value as "high" | "medium" | "low",
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="high">高危</option>
                    <option value="medium">中危</option>
                    <option value="low">低危</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    匹配模式
                  </label>
                  <select
                    value={formData.matchMode}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        matchMode: e.target.value as
                          | "exact"
                          | "fuzzy"
                          | "regex",
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="exact">精确匹配</option>
                    <option value="fuzzy">模糊匹配</option>
                    <option value="regex">正则匹配</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    替换为
                  </label>
                  <input
                    type="text"
                    value={formData.replacement}
                    onChange={(e) =>
                      setFormData({ ...formData, replacement: e.target.value })
                    }
                    placeholder="***"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  备注说明
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="可选：添加备注说明"
                  rows={3}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
            <div className="shrink-0 border-t border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setShowEditModal(false);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  onClick={showAddModal ? handleAdd : handleEdit}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  {showAddModal ? "添加" : "保存"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
