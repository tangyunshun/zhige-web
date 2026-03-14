"use client";

import { useState } from "react";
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
  id: string;
  title: string;
  category: string;
  categoryIcon: string;
  content: string;
  views: number;
  likes: number;
  isTop: boolean;
  updateTime: string;
  status: "published" | "draft";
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

const initialHelpArticles: HelpArticle[] = [
  {
    id: "HA001",
    title: "如何注册知阁账号？",
    category: "新手入门",
    categoryIcon: "🚀",
    content:
      '注册知阁账号非常简单，只需要以下几步：\n1. 打开知阁官网或APP\n2. 点击右上角"注册"按钮\n3. 输入手机号并获取验证码\n4. 设置密码并完成注册',
    views: 15680,
    likes: 324,
    isTop: true,
    updateTime: "2024-01-15",
    status: "published",
  },
  {
    id: "HA002",
    title: "如何上传文件？",
    category: "上传下载",
    categoryIcon: "📤",
    content:
      '上传文件步骤：\n1. 登录账号后点击"上传"按钮\n2. 选择要上传的文件\n3. 填写文件标题和描述\n4. 选择分类和标签\n5. 点击"发布"完成上传',
    views: 12350,
    likes: 256,
    isTop: true,
    updateTime: "2024-01-14",
    status: "published",
  },
  {
    id: "HA003",
    title: "积分获取方式有哪些？",
    category: "积分规则",
    categoryIcon: "💰",
    content:
      "积分获取方式：\n1. 每日签到获得5积分\n2. 上传文件获得10积分/个\n3. 内容被下载获得3积分/次\n4. 邀请好友获得100积分/人\n5. 参与活动获得额外奖励",
    views: 9870,
    likes: 189,
    isTop: false,
    updateTime: "2024-01-13",
    status: "published",
  },
  {
    id: "HA004",
    title: "VIP会员有什么特权？",
    category: "VIP会员",
    categoryIcon: "👑",
    content:
      "VIP会员特权：\n1. 无限下载次数\n2. 专属高速下载通道\n3. 免广告体验\n4. 专属客服服务\n5. 更多存储空间",
    views: 8540,
    likes: 167,
    isTop: false,
    updateTime: "2024-01-12",
    status: "published",
  },
  {
    id: "HA005",
    title: "如何修改密码？",
    category: "账号相关",
    categoryIcon: "👤",
    content:
      '修改密码步骤：\n1. 进入"账号设置"\n2. 点击"安全设置"\n3. 选择"修改密码"\n4. 输入旧密码和新密码\n5. 点击"确认修改"',
    views: 6230,
    likes: 98,
    isTop: false,
    updateTime: "2024-01-11",
    status: "published",
  },
  {
    id: "HA006",
    title: "忘记密码怎么办？",
    category: "账号相关",
    categoryIcon: "👤",
    content:
      '找回密码步骤：\n1. 点击登录页"忘记密码"\n2. 输入注册手机号\n3. 获取并输入验证码\n4. 设置新密码\n5. 完成密码重置',
    views: 5890,
    likes: 87,
    isTop: false,
    updateTime: "2024-01-10",
    status: "published",
  },
  {
    id: "HA007",
    title: "如何申请成为创作者？",
    category: "新手入门",
    categoryIcon: "🚀",
    content:
      '创作者申请流程：\n1. 完成实名认证\n2. 进入"创作者中心"\n3. 填写创作者信息\n4. 提交审核\n5. 等待审核结果',
    views: 4560,
    likes: 76,
    isTop: false,
    updateTime: "2024-01-09",
    status: "draft",
  },
];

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

  const toggleArticleTop = (id: string) => {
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
    const matchSearch = a.title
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
              {filteredArticles.map((article) => (
                <div
                  key={article.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-indigo-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        {article.isTop && (
                          <Star
                            size={14}
                            className="fill-amber-500 text-amber-500"
                          />
                        )}
                        <h3 className="font-bold text-slate-800">
                          {article.title}
                        </h3>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                          {article.categoryIcon} {article.category}
                        </span>
                        {article.status === "draft" && (
                          <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-600">
                            草稿
                          </span>
                        )}
                      </div>
                      <p className="mb-2 line-clamp-2 text-xs text-slate-500">
                        {article.content.substring(0, 100)}...
                      </p>
                      <div className="flex items-center gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Eye size={12} />
                          {article.views.toLocaleString()} 浏览
                        </span>
                        <span className="flex items-center gap-1">
                          <ThumbsUp size={12} />
                          {article.likes} 点赞
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {article.updateTime}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleArticleTop(article.id)}
                        className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                          article.isTop
                            ? "bg-amber-100 text-amber-600 hover:bg-amber-50"
                            : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <Star
                          size={12}
                          className={article.isTop ? "fill-amber-500" : ""}
                        />
                        {article.isTop ? "已置顶" : "置顶"}
                      </button>
                      <button
                        onClick={() => setEditingArticle(article)}
                        className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        <Edit3 size={12} />
                        编辑
                      </button>
                    </div>
                  </div>
                </div>
              ))}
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
                {editingArticle.id ? "编辑文章" : "新建文章"}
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
                  文章标题
                </label>
                <input
                  type="text"
                  value={editingArticle.title || ""}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      title: e.target.value,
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
                      const cat = categories.find(
                        (c) => c.name === e.target.value,
                      );
                      setEditingArticle({
                        ...editingArticle,
                        category: e.target.value,
                        categoryIcon: cat?.icon || "📄",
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
                    发布状态
                  </label>
                  <select
                    value={editingArticle.status || "draft"}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        status: e.target.value as any,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="draft">草稿</option>
                    <option value="published">已发布</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  文章内容
                </label>
                <textarea
                  value={editingArticle.content || ""}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      content: e.target.value,
                    })
                  }
                  rows={12}
                  className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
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
                    setHelpArticles(
                      helpArticles.map((a) =>
                        a.id === editingArticle.id ? editingArticle : a,
                      ),
                    );
                  } else {
                    setHelpArticles([
                      ...helpArticles,
                      {
                        ...editingArticle,
                        id: `HA${Date.now()}`,
                        views: 0,
                        likes: 0,
                        isTop: false,
                        updateTime: new Date().toLocaleDateString(),
                      },
                    ]);
                  }
                  setEditingArticle(null);
                  showToast("文章已保存");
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
    </div>
  );
}
