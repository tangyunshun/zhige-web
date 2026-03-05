"use client";

import React, { useState } from "react";
import {
  Puzzle,
  Sparkles,
  Plus,
  Search,
  Filter,
  Link as LinkIcon,
  FileText,
  Lightbulb,
  MessageSquareQuote,
  CheckCircle2,
  Clock,
  Wand2,
  X,
  Bookmark,
  Hash,
  Copy,
  Edit3,
  Trash2,
  Chrome,
  Smartphone,
  AlignLeft,
  Image as ImageIcon,
  MessageCircle,
} from "lucide-react";

// ================= 模拟数据 =================
const myLegoPieces = [
  {
    id: 1,
    type: "quote",
    title: "Naval 关于财富的定义",
    content:
      "财富是在你睡觉时也能为你赚钱的资产。金钱是我们转换时间和财富的方式。",
    source: "《纳瓦尔宝典》",
    tags: ["财富自由", "认知"],
    createdAt: "10分钟前",
    color: "border-indigo-400",
  },
  {
    id: 2,
    type: "link",
    title: "Next.js 14 官方缓存机制解析",
    content: "https://nextjs.org/docs/app/building-your-application/caching",
    source: "网页剪藏",
    tags: ["前端开发", "Next.js"],
    createdAt: "2小时前",
    color: "border-blue-400",
  },
  {
    id: 3,
    type: "idea",
    title: "SaaS 商业化变现灵感",
    content:
      "不要直接卖工具，要卖工作流闭环。悬赏大厅就是一个很好的双边市场例子。",
    source: "脑暴速记",
    tags: ["产品经理", "SaaS", "商业化"],
    createdAt: "昨天 16:30",
    color: "border-amber-400",
  },
  {
    id: 4,
    type: "note",
    title: "AI 提示词精调技巧",
    content:
      "在 prompt 最后加上 'Let's think step by step' 可以大幅提高大模型的逻辑推理能力。",
    source: "社区讨论",
    tags: ["AI教程", "Prompt"],
    createdAt: "3天前",
    color: "border-emerald-400",
  },
  {
    id: 5,
    type: "quote",
    title: "关于张一鸣的延迟满足",
    content:
      "很多人人生中一半的问题都是因为没有延迟满足感造成的。延迟满足感本质是克服人性的弱点。",
    source: "字节内部讲话",
    tags: ["人物传记", "认知"],
    createdAt: "5天前",
    color: "border-indigo-400",
  },
];

const popularTags = [
  "SaaS",
  "财富自由",
  "认知",
  "AI教程",
  "产品经理",
  "前端开发",
  "营销变现",
];

export default function MyLegoPage() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeTag, setActiveTag] = useState("");
  const [selectedPieces, setSelectedPieces] = useState<number[]>([]);
  const [activeFolder, setActiveFolder] = useState("all");
  const [showTagManager, setShowTagManager] = useState(false);
  const [showFolderManager, setShowFolderManager] = useState(false);

  // 模拟文件夹数据
  const folders = [
    { id: "all", name: "全部", count: 1245 },
    { id: "work", name: "工作", count: 450 },
    { id: "study", name: "学习", count: 320 },
    { id: "life", name: "生活", count: 210 },
    { id: "ideas", name: "创意", count: 265 },
  ];

  const toggleSelection = (id: number) => {
    if (selectedPieces.includes(id)) {
      setSelectedPieces(selectedPieces.filter((pieceId) => pieceId !== id));
    } else {
      setSelectedPieces([...selectedPieces, id]);
    }
  };

  const renderIcon = (type: string) => {
    switch (type) {
      case "quote":
        return <MessageSquareQuote size={14} className="text-indigo-500" />;
      case "link":
        return <LinkIcon size={14} className="text-blue-500" />;
      case "idea":
        return <Lightbulb size={14} className="text-amber-500" />;
      case "note":
        return <FileText size={14} className="text-emerald-500" />;
      default:
        return <Bookmark size={14} className="text-slate-400" />;
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F8FAFC] p-4 pb-36 font-sans text-slate-800 selection:bg-indigo-200 selection:text-indigo-900 md:p-8">
      {/* 1. 极其通透的头部 */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-black tracking-tighter text-slate-800">
            <Puzzle size={28} className="text-indigo-500" /> 我的知识乐高
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-500">
            收集日常碎片，使用 AI 将它们拼装为高价值的知识资产。
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/60 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600">
            <FileText size={16} /> 导出与备份
          </button>
          <button className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/60 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600">
            <MessageCircle size={16} /> 协作与分享
          </button>
          <button className="flex shrink-0 transform items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-6 py-3 text-sm font-black text-white transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/30">
            <Plus size={18} /> 录入新碎片
          </button>
        </div>
      </div>

      {/* 2. 扩充版：业务大盘 + 生态同步 */}
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)]">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
            <Puzzle size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              已收集碎片
            </p>
            <p className="text-2xl font-black tracking-tight text-slate-800">
              1,245
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)]">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
            <Sparkles size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              拼装与生成
            </p>
            <p className="text-2xl font-black tracking-tight text-slate-800">
              128{" "}
              <span className="text-[10px] font-medium text-slate-400">次</span>
            </p>
          </div>
        </div>
        <div className="col-span-1 flex flex-col justify-center rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)] md:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
              <LinkIcon size={14} /> 多端碎片同步状态
            </p>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-black text-emerald-500">
              运行正常
            </span>
          </div>
          <div className="flex gap-3">
            <div className="group flex flex-1 cursor-pointer items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2 transition-colors hover:border-blue-200">
              <Chrome size={16} className="text-blue-500" />
              <div>
                <p className="text-[11px] font-bold text-slate-700 group-hover:text-blue-600">
                  浏览器插件
                </p>
                <p className="text-[9px] text-slate-400">
                  已绑定 • 昨日同步 5 条
                </p>
              </div>
            </div>
            <div className="group flex flex-1 cursor-pointer items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2 transition-colors hover:border-emerald-200">
              <Smartphone size={16} className="text-emerald-500" />
              <div>
                <p className="text-[11px] font-bold text-slate-700 group-hover:text-emerald-600">
                  微信收藏助手
                </p>
                <p className="text-[9px] text-rose-400">未绑定 • 点击配置</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. 文件夹导航 */}
      <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-700">文件夹</h3>
          <button
            onClick={() => setShowFolderManager(true)}
            className="text-xs font-bold text-indigo-600 hover:underline"
          >
            管理文件夹
          </button>
        </div>
        <div className="hide-scrollbar flex w-full gap-2 overflow-x-auto pb-2">
          {folders.map((folder) => (
            <button
              key={folder.id}
              onClick={() => setActiveFolder(folder.id)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-black transition-all ${activeFolder === folder.id ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/20" : "border border-transparent bg-slate-50 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"}`}
            >
              {folder.name} ({folder.count})
            </button>
          ))}
        </div>
      </div>

      {/* 4. 分类胶囊 & 搜索 & 标签云 (坚决去除暗色，全部使用亮色高亮) */}
      <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="hide-scrollbar flex w-full gap-2 overflow-x-auto pb-2 md:w-auto md:pb-0">
            {[
              { id: "all", title: "全部" },
              { id: "quote", title: "金句" },
              { id: "link", title: "链接" },
              { id: "idea", title: "灵感" },
              { id: "note", title: "速记" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                // 【核心修正点】：把之前犯错的 bg-slate-900 彻底改成了明亮的 bg-indigo-500！
                className={`whitespace-nowrap rounded-full px-5 py-2 text-xs font-black transition-all ${activeFilter === tab.id ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/20" : "border border-transparent bg-slate-50 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"}`}
              >
                {tab.title}
              </button>
            ))}
          </div>

          <div className="flex w-full items-center gap-3 md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                type="text"
                placeholder="全局搜索灵感库..."
                className="w-full rounded-full border border-slate-200/60 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-50"
              />
            </div>
            <button className="rounded-full border border-slate-200/60 p-2.5 text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-600">
              <Filter size={16} />
            </button>
          </div>
        </div>

        {/* 横向标签云引擎 */}
        <div className="hide-scrollbar flex items-center justify-between gap-2 overflow-x-auto border-t border-slate-100 pt-3">
          <div className="flex items-center gap-2">
            <Hash size={14} className="mr-1 shrink-0 text-slate-300" />
            {popularTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTag(activeTag === tag ? "" : tag)}
                className={`whitespace-nowrap rounded-md border px-3 py-1 text-[11px] font-bold transition-colors ${activeTag === tag ? "border-indigo-200 bg-indigo-50 text-indigo-600" : "border-slate-200 bg-white text-slate-500 hover:border-indigo-200 hover:text-indigo-500"}`}
              >
                {tag}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowTagManager(true)}
            className="shrink-0 rounded-md border border-slate-200 bg-white px-3 py-1 text-[11px] font-bold text-slate-500 hover:border-indigo-200 hover:text-indigo-600"
          >
            管理标签
          </button>
        </div>
      </div>

      {/* 4. 瀑布流/网格碎片画廊 */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {myLegoPieces.map((piece) => {
          const isSelected = selectedPieces.includes(piece.id);
          return (
            <div
              key={piece.id}
              className={`group relative rounded-2xl border-l-4 bg-white p-5 ${piece.color} border-y border-r border-y-slate-100 border-r-slate-100 transition-all duration-200 ${isSelected ? "-translate-y-1 transform bg-indigo-50/30 shadow-xl shadow-indigo-500/10 ring-2 ring-indigo-400" : "shadow-sm hover:border-indigo-100 hover:shadow-md"}`}
            >
              <div
                className="absolute inset-0 z-0 cursor-pointer"
                onClick={() => toggleSelection(piece.id)}
              ></div>

              <div className="relative z-10 mb-3 flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-100 bg-slate-50">
                    {renderIcon(piece.type)}
                  </span>
                  <span className="rounded-md border border-slate-100 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-400">
                    {piece.source}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="mr-2 flex items-center gap-1 rounded-md border border-slate-100 bg-white px-1 py-0.5 opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                    <button
                      className="rounded p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-500"
                      title="一键复制"
                    >
                      <Copy size={12} />
                    </button>
                    <button
                      className="rounded p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-500"
                      title="编辑"
                    >
                      <Edit3 size={12} />
                    </button>
                    <button
                      className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                      title="删除"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSelection(piece.id);
                    }}
                    className={`flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border transition-colors ${isSelected ? "border-indigo-500 bg-indigo-500 text-white" : "border-slate-200 bg-white text-transparent group-hover:border-indigo-300"}`}
                  >
                    <CheckCircle2
                      size={14}
                      className={isSelected ? "opacity-100" : "opacity-0"}
                    />
                  </div>
                </div>
              </div>

              <div className="pointer-events-none relative z-10">
                <h3 className="mb-2 text-sm font-black leading-snug text-slate-800">
                  {piece.title}
                </h3>
                {piece.type === "link" ? (
                  <p className="line-clamp-2 break-all rounded-lg border border-blue-100 bg-blue-50/50 p-2 text-xs font-medium text-blue-500">
                    {piece.content}
                  </p>
                ) : (
                  <p className="line-clamp-3 text-xs font-medium leading-relaxed text-slate-500">
                    {piece.content}
                  </p>
                )}
              </div>

              <div className="pointer-events-none relative z-10 mt-4 flex items-end justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {piece.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-slate-100 bg-slate-50 px-1.5 py-0.5 text-[9px] font-bold text-slate-400"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <div className="flex shrink-0 items-center gap-1 text-[9px] font-bold text-slate-300">
                  <Clock size={10} /> {piece.createdAt}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 5. 全模态悬浮 AI 吧台 */}
      <div
        className={`fixed bottom-8 left-1/2 z-50 -translate-x-1/2 transform transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${selectedPieces.length > 0 ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-24 scale-95 opacity-0"}`}
      >
        <div className="flex min-w-[320px] flex-col items-center gap-3 rounded-2xl border border-slate-200/60 bg-white/90 p-2 shadow-[0_20px_50px_-15px_rgba(79,70,229,0.3)] backdrop-blur-xl md:min-w-[650px] md:flex-row md:gap-4">
          <div className="flex w-full items-center justify-between gap-3 border-b border-slate-100 py-1 pl-3 pr-4 md:w-auto md:justify-start md:border-b-0 md:border-r md:py-0">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedPieces([])}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-500"
              >
                <X size={12} strokeWidth={3} />
              </button>
              <span className="text-sm font-black text-slate-700">
                选中{" "}
                <span className="mx-0.5 font-black text-indigo-600">
                  {selectedPieces.length}
                </span>{" "}
                项
              </span>
            </div>
          </div>

          <div className="flex w-full items-center justify-center gap-1.5 pb-1 pr-1 md:w-auto md:justify-end md:pb-0">
            <button className="flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-600 md:flex-none">
              <AlignLeft size={14} /> 智能摘要
            </button>
            <button className="flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-amber-50 hover:text-amber-600 md:flex-none">
              <ImageIcon size={14} /> 生成海报
            </button>
            <button className="flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-600 md:flex-none">
              <MessageCircle size={14} /> 转为帖子
            </button>
            <button className="flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-purple-50 hover:text-purple-600 md:flex-none">
              <Hash size={14} /> 主题聚类
            </button>
            <button className="flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-600 md:flex-none">
              <Lightbulb size={14} /> 拼装建议
            </button>
            <button className="ml-1 flex transform items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 px-5 py-2.5 text-xs font-black text-white transition-all hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/30">
              <Wand2 size={14} /> 深度拼装
            </button>
          </div>
        </div>
      </div>

      {/* 标签管理弹窗 */}
      {showTagManager && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">管理标签</h3>
              <button
                onClick={() => setShowTagManager(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="mb-6">
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  添加新标签
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="输入标签名称"
                    className="flex-1 rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50"
                  />
                  <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700">
                    添加
                  </button>
                </div>
              </div>

              <div>
                <h4 className="mb-3 text-sm font-bold text-slate-700">
                  现有标签
                </h4>
                <div className="space-y-2">
                  {popularTags.map((tag, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3"
                    >
                      <span className="text-sm text-slate-700">{tag}</span>
                      <div className="flex gap-2">
                        <button className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-600">
                          <Edit3 size={16} />
                        </button>
                        <button className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-600">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="shrink-0 border-t border-slate-100 p-6">
              <button
                onClick={() => setShowTagManager(false)}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              >
                保存并关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 文件夹管理弹窗 */}
      {showFolderManager && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
            {/* 弹窗头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800">管理文件夹</h3>
              <button
                onClick={() => setShowFolderManager(false)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="mb-6">
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  添加新文件夹
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="输入文件夹名称"
                    className="flex-1 rounded-lg border border-slate-200/60 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50"
                  />
                  <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700">
                    添加
                  </button>
                </div>
              </div>

              <div>
                <h4 className="mb-3 text-sm font-bold text-slate-700">
                  现有文件夹
                </h4>
                <div className="space-y-2">
                  {folders.map((folder, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3"
                    >
                      <div>
                        <span className="text-sm font-bold text-slate-700">
                          {folder.name}
                        </span>
                        <span className="ml-2 text-xs text-slate-400">
                          ({folder.count} 个碎片)
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-600">
                          <Edit3 size={16} />
                        </button>
                        {folder.id !== "all" && (
                          <button className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-600">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="shrink-0 border-t border-slate-100 p-6">
              <button
                onClick={() => setShowFolderManager(false)}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              >
                保存并关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
