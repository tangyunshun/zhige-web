"use client";

import { useState, useEffect } from "react";
import {
  FileText,
  HelpCircle,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Eye,
  Clock,
  User,
  ChevronRight,
  Save,
  FileQuestion,
  BookOpen,
  MessageSquare,
  Video,
  Link2,
  FolderOpen,
  Star,
  ThumbsUp,
  ArrowRight,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface Agreement {
  id: string;
  title: string;
  type: "user" | "privacy" | "creator" | "vip" | "other";
  content: string;
  version: string;
  updateTime: string;
  updater: string;
  isActive: boolean;
  isRequired: boolean;
}

interface HelpArticle {
  id: number;
  question: string;
  answer: string;
  category: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface HelpCategory {
  id: string;
  name: string;
  icon: string;
  articleCount: number;
  order: number;
}

const initialAgreements: Agreement[] = [
  {
    id: "AG001",
    title: "用户服务协议",
    type: "user",
    content:
      "知阁用户服务协议\n\n欢迎使用知阁平台！\n\n本协议是您与知阁平台之间关于使用知阁平台服务所订立的协议...",
    version: "v3.2.0",
    updateTime: "2024-01-15 10:30",
    updater: "超级管理员",
    isActive: true,
    isRequired: true,
  },
  {
    id: "AG002",
    title: "隐私政策",
    type: "privacy",
    content:
      "知阁隐私政策\n\n我们深知个人信息对您的重要性，并会尽全力保护您的个人信息安全...",
    version: "v2.5.0",
    updateTime: "2024-01-10 14:20",
    updater: "超级管理员",
    isActive: true,
    isRequired: true,
  },
  {
    id: "AG003",
    title: "创作者服务协议",
    type: "creator",
    content:
      "知阁创作者服务协议\n\n本协议适用于在知阁平台上传、发布内容的创作者...",
    version: "v1.8.0",
    updateTime: "2024-01-08 09:15",
    updater: "内容运营-张三",
    isActive: true,
    isRequired: false,
  },
  {
    id: "AG004",
    title: "VIP会员服务协议",
    type: "vip",
    content: "知阁VIP会员服务协议\n\n本协议规定了知阁VIP会员的权利和义务...",
    version: "v1.3.0",
    updateTime: "2024-01-05 16:45",
    updater: "超级管理员",
    isActive: true,
    isRequired: false,
  },
  {
    id: "AG005",
    title: "版权声明",
    type: "other",
    content:
      "知阁版权声明\n\n知阁平台尊重知识产权，致力于保护创作者的合法权益...",
    version: "v1.0.0",
    updateTime: "2024-01-01 00:00",
    updater: "超级管理员",
    isActive: true,
    isRequired: false,
  },
];

const initialCategories: HelpCategory[] = [
  { id: "HC001", name: "新手入门", icon: "🚀", articleCount: 12, order: 1 },
  { id: "HC002", name: "账号相关", icon: "👤", articleCount: 8, order: 2 },
  { id: "HC003", name: "上传下载", icon: "📤", articleCount: 15, order: 3 },
  { id: "HC004", name: "积分规则", icon: "💰", articleCount: 6, order: 4 },
  { id: "HC005", name: "VIP会员", icon: "👑", articleCount: 10, order: 5 },
  { id: "HC006", name: "常见问题", icon: "❓", articleCount: 20, order: 6 },
];

const initialHelpArticles: HelpArticle[] = [];

export default function AgreementsPage() {
  const [activeTab, setActiveTab] = useState<"agreements" | "help">(
    "agreements",
  );
  const [agreements, setAgreements] = useState(initialAgreements);
  const [helpArticles, setHelpArticles] = useState(initialHelpArticles);
  const [categories, setCategories] = useState(initialCategories);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [editingAgreement, setEditingAgreement] = useState<Agreement | null>(
    null,
  );
  const [editingArticle, setEditingArticle] = useState<HelpArticle | null>(
    null,
  );
  const [showPreview, setShowPreview] = useState(false);
  const [toast, setToast] = useState({
    show: false,
    msg: "",
    type: "success" as "success" | "error",
  });
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type?: "danger" | "warning" | "info";
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 获取FAQ数据
  const fetchFaqs = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/admin/faq");
      const data = await response.json();
      if (data.success) {
        // 转换数据结构，确保字段名与前端接口一致
        const formattedFaqs = data.faqs.map((faq: any) => ({
          id: faq.id,
          question: faq.question,
          answer: faq.answer,
          category: faq.category,
          order: faq.order,
          isActive: faq.isActive,
          createdAt: faq.createdAt,
          updatedAt: faq.updatedAt,
        }));
        setHelpArticles(formattedFaqs);
      } else {
        showToast("获取FAQ失败", "error");
      }
    } catch (error) {
      console.error("获取FAQ失败:", error);
      showToast("获取FAQ失败", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // 新增FAQ
  const handleAddFaq = async (
    faqData: Omit<HelpArticle, "id" | "createdAt" | "updatedAt">,
  ) => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/admin/faq", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(faqData),
      });
      const data = await response.json();
      if (data.success) {
        showToast("FAQ创建成功");
        fetchFaqs();
      } else {
        showToast("FAQ创建失败", "error");
      }
    } catch (error) {
      console.error("创建FAQ失败:", error);
      showToast("FAQ创建失败", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // 更新FAQ
  const handleUpdateFaq = async (
    id: number,
    faqData: Omit<HelpArticle, "id" | "createdAt" | "updatedAt">,
  ) => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/admin/faq/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(faqData),
      });
      const data = await response.json();
      if (data.success) {
        showToast("FAQ更新成功");
        fetchFaqs();
      } else {
        showToast("FAQ更新失败", "error");
      }
    } catch (error) {
      console.error("更新FAQ失败:", error);
      showToast("FAQ更新失败", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // 删除FAQ
  const handleDeleteFaq = (id: number) => {
    setConfirmDialog({
      isOpen: true,
      title: "删除FAQ",
      message: "确定要删除这个FAQ吗？",
      onConfirm: async () => {
        try {
          setIsLoading(true);
          const response = await fetch(`/api/admin/faq/${id}`, {
            method: "DELETE",
          });
          const data = await response.json();
          if (data.success) {
            showToast("FAQ删除成功");
            fetchFaqs();
          } else {
            showToast("FAQ删除失败", "error");
          }
        } catch (error) {
          console.error("删除FAQ失败:", error);
          showToast("删除FAQ失败", "error");
        } finally {
          setIsLoading(false);
        }
        setConfirmDialog(null);
      },
      type: "danger",
    });
  };

  // 切换FAQ状态
  const toggleFaqStatus = async (id: number, currentStatus: boolean) => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/admin/faq/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      const data = await response.json();
      if (data.success) {
        showToast("FAQ状态更新成功");
        fetchFaqs();
      } else {
        showToast("FAQ状态更新失败", "error");
      }
    } catch (error) {
      console.error("更新FAQ状态失败:", error);
      showToast("FAQ状态更新失败", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // 初始化时获取FAQ数据
  useEffect(() => {
    if (activeTab === "help") {
      fetchFaqs();
    }
  }, [activeTab]);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const getAgreementTypeBadge = (type: string) => {
    const badges: Record<string, { bg: string; text: string; label: string }> =
      {
        user: { bg: "bg-blue-100", text: "text-blue-600", label: "用户协议" },
        privacy: {
          bg: "bg-purple-100",
          text: "text-purple-600",
          label: "隐私政策",
        },
        creator: {
          bg: "bg-emerald-100",
          text: "text-emerald-600",
          label: "创作者协议",
        },
        vip: { bg: "bg-amber-100", text: "text-amber-600", label: "VIP协议" },
        other: { bg: "bg-slate-100", text: "text-slate-600", label: "其他" },
      };
    return badges[type] || badges.other;
  };

  const toggleAgreement = (id: string) => {
    setAgreements(
      agreements.map((a) =>
        a.id === id ? { ...a, isActive: !a.isActive } : a,
      ),
    );
    showToast("协议状态已更新");
  };

  const toggleArticleTop = (id: number) => {
    setHelpArticles(
      helpArticles.map((a) => (a.id === id ? { ...a, isTop: !a.isTop } : a)),
    );
    showToast("置顶状态已更新");
  };

  const filteredAgreements = agreements.filter((a) => {
    const matchSearch = a.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchType = selectedType === "all" || a.type === selectedType;
    return matchSearch && matchType;
  });

  const filteredArticles = helpArticles.filter((a) => {
    const matchSearch = a.question
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchCategory =
      selectedCategory === "all" || a.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  return (
    <div className="flex h-screen w-full bg-[#F8FAFC]">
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

      <div className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="shrink-0 border-b border-slate-100 p-4">
          <h1 className="text-lg font-bold text-slate-800">协议与帮助</h1>
          <p className="mt-1 text-xs text-slate-500">管理平台协议与帮助文档</p>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <div className="space-y-1">
            <button
              onClick={() => setActiveTab("agreements")}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                activeTab === "agreements"
                  ? "bg-indigo-50 text-indigo-600"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <FileText
                size={18}
                className={
                  activeTab === "agreements"
                    ? "text-indigo-500"
                    : "text-slate-400"
                }
              />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">平台协议</div>
                <div className="text-[10px] text-slate-400">
                  用户协议、隐私政策等
                </div>
              </div>
              <span className="text-xs font-medium text-slate-400">
                {agreements.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("help")}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                activeTab === "help"
                  ? "bg-indigo-50 text-indigo-600"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <HelpCircle
                size={18}
                className={
                  activeTab === "help" ? "text-indigo-500" : "text-slate-400"
                }
              />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">帮助中心</div>
                <div className="text-[10px] text-slate-400">
                  FAQ、使用指南等
                </div>
              </div>
              <span className="text-xs font-medium text-slate-400">
                {helpArticles.length}
              </span>
            </button>
          </div>

          {activeTab === "help" && (
            <div className="mt-6">
              <h4 className="mb-3 text-xs font-bold uppercase text-slate-500">
                帮助分类
              </h4>
              <div className="space-y-1">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left transition-colors ${
                      selectedCategory === cat.name
                        ? "bg-indigo-50 text-indigo-600"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-base">{cat.icon}</span>
                    <span className="flex-1 text-sm">{cat.name}</span>
                    <span className="text-xs text-slate-400">
                      {cat.articleCount}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-slate-100 p-3">
          <button
            onClick={() =>
              activeTab === "agreements"
                ? setEditingAgreement({} as Agreement)
                : setEditingArticle({} as HelpArticle)
            }
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus size={16} />
            {activeTab === "agreements" ? "新建协议" : "新建文章"}
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="shrink-0 border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                {activeTab === "agreements" ? (
                  <FileText size={20} className="text-indigo-600" />
                ) : (
                  <HelpCircle size={20} className="text-indigo-600" />
                )}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {activeTab === "agreements" ? "平台协议管理" : "帮助中心管理"}
                </h2>
                <p className="text-xs text-slate-500">
                  {activeTab === "agreements"
                    ? "管理用户协议、隐私政策等法律文档"
                    : "管理帮助文章、FAQ等内容"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  placeholder="搜索..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64 rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {activeTab === "agreements" ? (
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="all">全部类型</option>
                  <option value="user">用户协议</option>
                  <option value="privacy">隐私政策</option>
                  <option value="creator">创作者协议</option>
                  <option value="vip">VIP协议</option>
                  <option value="other">其他</option>
                </select>
              ) : (
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="all">全部分类</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === "agreements" ? (
            <div className="space-y-3">
              {filteredAgreements.map((agreement) => {
                const typeBadge = getAgreementTypeBadge(agreement.type);
                return (
                  <div
                    key={agreement.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-indigo-200"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="mb-1 flex items-center gap-2">
                          <h3 className="font-bold text-slate-800">
                            {agreement.title}
                          </h3>
                          <span
                            className={`rounded px-2 py-0.5 text-xs font-medium ${typeBadge.bg} ${typeBadge.text}`}
                          >
                            {typeBadge.label}
                          </span>
                          {agreement.isRequired && (
                            <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-600">
                              必读
                            </span>
                          )}
                          {!agreement.isActive && (
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                              已禁用
                            </span>
                          )}
                        </div>
                        <p className="mb-2 line-clamp-2 text-xs text-slate-500">
                          {agreement.content.substring(0, 100)}...
                        </p>
                        <div className="flex items-center gap-4 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <Clock size={12} />
                            {agreement.updateTime}
                          </span>
                          <span className="flex items-center gap-1">
                            <User size={12} />
                            {agreement.updater}
                          </span>
                          <span>版本: {agreement.version}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingAgreement(agreement);
                            setShowPreview(true);
                          }}
                          className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          <Eye size={12} />
                          预览
                        </button>
                        <button
                          onClick={() => setEditingAgreement(agreement)}
                          className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          <Edit3 size={12} />
                          编辑
                        </button>
                        <button
                          onClick={() => toggleAgreement(agreement.id)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            agreement.isActive
                              ? "bg-indigo-600"
                              : "bg-slate-200"
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                              agreement.isActive
                                ? "translate-x-5"
                                : "translate-x-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {isLoading ? (
                <div className="flex h-32 items-center justify-center">
                  <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-t-2 border-indigo-500"></div>
                </div>
              ) : filteredArticles.length === 0 ? (
                <div className="flex h-32 flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200">
                  <HelpCircle size={48} className="mb-2 text-slate-300" />
                  <p className="text-slate-500">暂无FAQ数据</p>
                </div>
              ) : (
                filteredArticles.map((article) => {
                  const category = categories.find(
                    (cat) => cat.name === article.category,
                  );
                  return (
                    <div
                      key={article.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-indigo-200"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="mb-1 flex items-center gap-2">
                            <h3 className="font-bold text-slate-800">
                              {article.question}
                            </h3>
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                              {category?.icon || "📄"} {article.category}
                            </span>
                            {!article.isActive && (
                              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                                已禁用
                              </span>
                            )}
                          </div>
                          <p className="mb-2 line-clamp-2 text-xs text-slate-500">
                            {article.answer.substring(0, 100)}...
                          </p>
                          <div className="flex items-center gap-4 text-xs text-slate-400">
                            <span className="flex items-center gap-1">
                              <Clock size={12} />
                              {new Date(article.updatedAt).toLocaleString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <FileText size={12} />
                              排序: {article.order}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setEditingArticle(article)}
                            className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                          >
                            <Edit3 size={12} />
                            编辑
                          </button>
                          <button
                            onClick={() => handleDeleteFaq(article.id)}
                            className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={12} />
                            删除
                          </button>
                          <button
                            onClick={() =>
                              toggleFaqStatus(article.id, article.isActive)
                            }
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              article.isActive
                                ? "bg-indigo-600"
                                : "bg-slate-200"
                            }`}
                          >
                            <span
                              className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                                article.isActive
                                  ? "translate-x-5"
                                  : "translate-x-0.5"
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {editingAgreement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3">
              <h3 className="font-bold text-slate-800">
                {editingAgreement.id ? "编辑协议" : "新建协议"}
              </h3>
              <button
                onClick={() => setEditingAgreement(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle size={20} />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    协议标题
                  </label>
                  <input
                    type="text"
                    value={editingAgreement.title || ""}
                    onChange={(e) =>
                      setEditingAgreement({
                        ...editingAgreement,
                        title: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    协议类型
                  </label>
                  <select
                    value={editingAgreement.type || "user"}
                    onChange={(e) =>
                      setEditingAgreement({
                        ...editingAgreement,
                        type: e.target.value as any,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="user">用户协议</option>
                    <option value="privacy">隐私政策</option>
                    <option value="creator">创作者协议</option>
                    <option value="vip">VIP协议</option>
                    <option value="other">其他</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    版本号
                  </label>
                  <input
                    type="text"
                    value={editingAgreement.version || ""}
                    onChange={(e) =>
                      setEditingAgreement({
                        ...editingAgreement,
                        version: e.target.value,
                      })
                    }
                    placeholder="例如: v1.0.0"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div className="flex items-end gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={editingAgreement.isRequired || false}
                      onChange={(e) =>
                        setEditingAgreement({
                          ...editingAgreement,
                          isRequired: e.target.checked,
                        })
                      }
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    <span className="text-sm text-slate-600">设为必读</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  协议内容
                </label>
                <textarea
                  value={editingAgreement.content || ""}
                  onChange={(e) =>
                    setEditingAgreement({
                      ...editingAgreement,
                      content: e.target.value,
                    })
                  }
                  rows={15}
                  className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex shrink-0 justify-end gap-2 border-t border-slate-100 px-4 py-3">
              <button
                onClick={() => setEditingAgreement(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={() => {
                  if (editingAgreement.id) {
                    setAgreements(
                      agreements.map((a) =>
                        a.id === editingAgreement.id ? editingAgreement : a,
                      ),
                    );
                  } else {
                    setAgreements([
                      ...agreements,
                      {
                        ...editingAgreement,
                        id: `AG${Date.now()}`,
                        updateTime: new Date().toLocaleString(),
                        updater: "超级管理员",
                        isActive: true,
                      },
                    ]);
                  }
                  setEditingAgreement(null);
                  showToast("协议已保存");
                }}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <span className="flex items-center gap-2">
                  <Save size={16} />
                  保存
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {editingArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3">
              <h3 className="font-bold text-slate-800">
                {editingArticle.id ? "编辑FAQ" : "新建FAQ"}
              </h3>
              <button
                onClick={() => setEditingArticle(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle size={20} />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  问题
                </label>
                <input
                  type="text"
                  value={editingArticle.question || ""}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      question: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    所属分类
                  </label>
                  <select
                    value={editingArticle.category || ""}
                    onChange={(e) => {
                      setEditingArticle({
                        ...editingArticle,
                        category: e.target.value,
                      });
                    }}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    排序
                  </label>
                  <input
                    type="number"
                    value={editingArticle.order || 0}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        order: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  答案
                </label>
                <textarea
                  value={editingArticle.answer || ""}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      answer: e.target.value,
                    })
                  }
                  rows={12}
                  className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingArticle.isActive !== false}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      isActive: e.target.checked,
                    })
                  }
                  className="rounded border-slate-300 text-indigo-600"
                />
                <span className="text-sm text-slate-600">启用</span>
              </div>
            </div>
            <div className="flex shrink-0 justify-end gap-2 border-t border-slate-100 px-4 py-3">
              <button
                onClick={() => setEditingArticle(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={() => {
                  if (editingArticle.id) {
                    handleUpdateFaq(editingArticle.id, {
                      question: editingArticle.question || "",
                      answer: editingArticle.answer || "",
                      category: editingArticle.category || "",
                      order: editingArticle.order || 0,
                      isActive: editingArticle.isActive !== false,
                    });
                  } else {
                    handleAddFaq({
                      question: editingArticle.question || "",
                      answer: editingArticle.answer || "",
                      category: editingArticle.category || "",
                      order: editingArticle.order || 0,
                      isActive: editingArticle.isActive !== false,
                    });
                  }
                  setEditingArticle(null);
                }}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <span className="flex items-center gap-2">
                  <Save size={16} />
                  保存
                </span>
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
