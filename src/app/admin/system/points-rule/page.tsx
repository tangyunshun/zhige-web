"use client";

import { useState } from "react";
import {
  Gift,
  Coins,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Zap,
  Target,
  TrendingUp,
  Users,
  Clock,
  Award,
  Star,
  Percent,
  RefreshCw,
  Copy,
  Settings,
} from "lucide-react";

interface BlindBox {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  category: "normal" | "rare" | "legendary";
  items: BlindBoxItem[];
  isActive: boolean;
  totalSold: number;
  dailyLimit: number;
  startTime: string;
  endTime: string;
  coverImage: string;
}

interface BlindBoxItem {
  id: string;
  name: string;
  probability: number;
  quantity: number;
  icon: string;
  rarity: "common" | "uncommon" | "rare" | "legendary";
}

interface PointsRule {
  id: string;
  name: string;
  action: string;
  points: number;
  dailyLimit: number;
  description: string;
  isActive: boolean;
  category: "earn" | "consume" | "bonus";
  icon: string;
  condition?: string;
}

const initialBlindBoxes: BlindBox[] = [
  {
    id: "BB001",
    name: "新手福利盲盒",
    description: "专为新用户准备的福利盲盒，百分百中奖",
    price: 10,
    originalPrice: 30,
    category: "normal",
    isActive: true,
    totalSold: 12580,
    dailyLimit: 100,
    startTime: "2024-01-01",
    endTime: "2024-12-31",
    coverImage: "🎁",
    items: [
      {
        id: "1",
        name: "100积分",
        probability: 40,
        quantity: 5000,
        icon: "💰",
        rarity: "common",
      },
      {
        id: "2",
        name: "200积分",
        probability: 30,
        quantity: 3000,
        icon: "💰",
        rarity: "uncommon",
      },
      {
        id: "3",
        name: "500积分",
        probability: 20,
        quantity: 1500,
        icon: "💎",
        rarity: "rare",
      },
      {
        id: "4",
        name: "VIP会员7天",
        probability: 10,
        quantity: 500,
        icon: "👑",
        rarity: "legendary",
      },
    ],
  },
  {
    id: "BB002",
    name: "创作达人盲盒",
    description: "上传文件即可获得的创作奖励盲盒",
    price: 0,
    originalPrice: 0,
    category: "normal",
    isActive: true,
    totalSold: 8956,
    dailyLimit: 50,
    startTime: "2024-01-01",
    endTime: "2024-12-31",
    coverImage: "🎨",
    items: [
      {
        id: "1",
        name: "50积分",
        probability: 50,
        quantity: 10000,
        icon: "💰",
        rarity: "common",
      },
      {
        id: "2",
        name: "100积分",
        probability: 30,
        quantity: 5000,
        icon: "💰",
        rarity: "uncommon",
      },
      {
        id: "3",
        name: "创作勋章",
        probability: 15,
        quantity: 2000,
        icon: "🏅",
        rarity: "rare",
      },
      {
        id: "4",
        name: "专属头像框",
        probability: 5,
        quantity: 500,
        icon: "🖼️",
        rarity: "legendary",
      },
    ],
  },
  {
    id: "BB003",
    name: "限定珍藏盲盒",
    description: "限时发售的珍藏版盲盒，稀有道具等你来抽",
    price: 88,
    originalPrice: 168,
    category: "rare",
    isActive: true,
    totalSold: 2340,
    dailyLimit: 20,
    startTime: "2024-03-01",
    endTime: "2024-03-31",
    coverImage: "🌟",
    items: [
      {
        id: "1",
        name: "500积分",
        probability: 35,
        quantity: 800,
        icon: "💰",
        rarity: "uncommon",
      },
      {
        id: "2",
        name: "1000积分",
        probability: 30,
        quantity: 600,
        icon: "💎",
        rarity: "rare",
      },
      {
        id: "3",
        name: "专属称号",
        probability: 20,
        quantity: 400,
        icon: "⭐",
        rarity: "rare",
      },
      {
        id: "4",
        name: "限定皮肤",
        probability: 15,
        quantity: 300,
        icon: "🎭",
        rarity: "legendary",
      },
    ],
  },
  {
    id: "BB004",
    name: "传说至尊盲盒",
    description: "最高级别的至尊盲盒，传说级道具等你解锁",
    price: 298,
    originalPrice: 598,
    category: "legendary",
    isActive: false,
    totalSold: 156,
    dailyLimit: 10,
    startTime: "2024-04-01",
    endTime: "2024-04-30",
    coverImage: "👑",
    items: [
      {
        id: "1",
        name: "2000积分",
        probability: 30,
        quantity: 50,
        icon: "💎",
        rarity: "rare",
      },
      {
        id: "2",
        name: "VIP会员30天",
        probability: 25,
        quantity: 40,
        icon: "👑",
        rarity: "rare",
      },
      {
        id: "3",
        name: "专属特效",
        probability: 25,
        quantity: 40,
        icon: "✨",
        rarity: "legendary",
      },
      {
        id: "4",
        name: "永久称号",
        probability: 20,
        quantity: 30,
        icon: "🏆",
        rarity: "legendary",
      },
    ],
  },
];

const initialPointsRules: PointsRule[] = [
  {
    id: "PR001",
    name: "每日签到",
    action: "daily_checkin",
    points: 5,
    dailyLimit: 1,
    description: "每日首次登录获得积分",
    isActive: true,
    category: "earn",
    icon: "📅",
    condition: "每日首次登录",
  },
  {
    id: "PR002",
    name: "连续签到奖励",
    action: "continuous_checkin",
    points: 10,
    dailyLimit: 1,
    description: "连续签到7天额外奖励",
    isActive: true,
    category: "bonus",
    icon: "🔥",
    condition: "连续签到满7天",
  },
  {
    id: "PR003",
    name: "完善资料",
    action: "complete_profile",
    points: 50,
    dailyLimit: 1,
    description: "首次完善个人资料",
    isActive: true,
    category: "earn",
    icon: "👤",
    condition: "首次完成",
  },
  {
    id: "PR004",
    name: "上传文件",
    action: "upload_file",
    points: 10,
    dailyLimit: 10,
    description: "成功上传并通过审核的文件",
    isActive: true,
    category: "earn",
    icon: "📤",
    condition: "文件审核通过",
  },
  {
    id: "PR005",
    name: "下载文件",
    action: "download_file",
    points: -5,
    dailyLimit: 50,
    description: "下载他人分享的文件",
    isActive: true,
    category: "consume",
    icon: "📥",
    condition: "每次下载",
  },
  {
    id: "PR006",
    name: "发布评论",
    action: "post_comment",
    points: 2,
    dailyLimit: 20,
    description: "发布有效评论获得积分",
    isActive: true,
    category: "earn",
    icon: "💬",
    condition: "评论字数≥10",
  },
  {
    id: "PR007",
    name: "获得点赞",
    action: "receive_like",
    points: 1,
    dailyLimit: 50,
    description: "内容被他人点赞",
    isActive: true,
    category: "earn",
    icon: "👍",
    condition: "每次被点赞",
  },
  {
    id: "PR008",
    name: "邀请好友",
    action: "invite_friend",
    points: 100,
    dailyLimit: 10,
    description: "成功邀请好友注册",
    isActive: true,
    category: "bonus",
    icon: "👥",
    condition: "好友完成注册",
  },
  {
    id: "PR009",
    name: "文件被下载",
    action: "file_downloaded",
    points: 3,
    dailyLimit: 100,
    description: "分享的文件被下载",
    isActive: true,
    category: "earn",
    icon: "📊",
    condition: "每次被下载",
  },
  {
    id: "PR010",
    name: "兑换商品",
    action: "redeem_product",
    points: -100,
    dailyLimit: 5,
    description: "积分商城兑换商品",
    isActive: true,
    category: "consume",
    icon: "🛒",
    condition: "每次兑换",
  },
  {
    id: "PR011",
    name: "参与活动",
    action: "join_event",
    points: 20,
    dailyLimit: 5,
    description: "参与平台活动获得奖励",
    isActive: true,
    category: "bonus",
    icon: "🎉",
    condition: "完成活动任务",
  },
  {
    id: "PR012",
    name: "内容精选",
    action: "content_featured",
    points: 50,
    dailyLimit: 3,
    description: "内容被选为精选推荐",
    isActive: true,
    category: "bonus",
    icon: "⭐",
    condition: "内容被官方推荐",
  },
];

export default function PointsRulePage() {
  const [activeTab, setActiveTab] = useState<"blindbox" | "points">("points");
  const [blindBoxes, setBlindBoxes] = useState(initialBlindBoxes);
  const [pointsRules, setPointsRules] = useState(initialPointsRules);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [expandedBox, setExpandedBox] = useState<string | null>(null);
  const [showAddBlindBoxModal, setShowAddBlindBoxModal] = useState(false);
  const [showAddPointsRuleModal, setShowAddPointsRuleModal] = useState(false);
  const [editingRule, setEditingRule] = useState<PointsRule | null>(null);
  const [toast, setToast] = useState({
    show: false,
    msg: "",
    type: "success" as "success" | "error",
  });

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const toggleBlindBox = (id: string) => {
    setBlindBoxes(
      blindBoxes.map((box) =>
        box.id === id ? { ...box, isActive: !box.isActive } : box,
      ),
    );
    showToast("盲盒状态已更新");
  };

  const togglePointsRule = (id: string) => {
    setPointsRules(
      pointsRules.map((rule) =>
        rule.id === id ? { ...rule, isActive: !rule.isActive } : rule,
      ),
    );
    showToast("积分规则状态已更新");
  };

  const getCategoryBadge = (category: string) => {
    const badges: Record<string, { bg: string; text: string; label: string }> =
      {
        normal: { bg: "bg-slate-100", text: "text-slate-600", label: "普通" },
        rare: { bg: "bg-purple-100", text: "text-purple-600", label: "稀有" },
        legendary: {
          bg: "bg-amber-100",
          text: "text-amber-600",
          label: "传说",
        },
      };
    return badges[category] || badges.normal;
  };

  const getRarityBadge = (rarity: string) => {
    const badges: Record<string, { bg: string; text: string; label: string }> =
      {
        common: { bg: "bg-slate-100", text: "text-slate-600", label: "普通" },
        uncommon: { bg: "bg-green-100", text: "text-green-600", label: "优秀" },
        rare: { bg: "bg-blue-100", text: "text-blue-600", label: "稀有" },
        legendary: {
          bg: "bg-amber-100",
          text: "text-amber-600",
          label: "传说",
        },
      };
    return badges[rarity] || badges.common;
  };

  const getRuleCategoryBadge = (category: string) => {
    const badges: Record<string, { bg: string; text: string; label: string }> =
      {
        earn: { bg: "bg-emerald-100", text: "text-emerald-600", label: "获取" },
        consume: { bg: "bg-red-100", text: "text-red-600", label: "消耗" },
        bonus: { bg: "bg-amber-100", text: "text-amber-600", label: "奖励" },
      };
    return badges[category] || badges.earn;
  };

  const filteredBlindBoxes = blindBoxes.filter((box) => {
    const matchSearch = box.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchCategory =
      filterCategory === "all" || box.category === filterCategory;
    return matchSearch && matchCategory;
  });

  const filteredPointsRules = pointsRules.filter((rule) => {
    const matchSearch = rule.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchCategory =
      filterCategory === "all" || rule.category === filterCategory;
    return matchSearch && matchCategory;
  });

  const totalPointsEarn = pointsRules
    .filter((r) => r.category === "earn" && r.isActive)
    .reduce((a, b) => a + b.points, 0);
  const totalPointsConsume = Math.abs(
    pointsRules
      .filter((r) => r.category === "consume" && r.isActive)
      .reduce((a, b) => a + b.points, 0),
  );

  return (
    <div className="relative min-h-screen w-full bg-[#F8FAFC] p-4 pb-24 font-sans text-slate-800 md:p-6 lg:p-8">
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

      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800">盲盒与积分规则</h1>
            <p className="mt-1 text-sm text-slate-500">
              管理平台盲盒奖励与积分获取消耗规则
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                activeTab === "blindbox"
                  ? setShowAddBlindBoxModal(true)
                  : setShowAddPointsRuleModal(true)
              }
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus size={16} />
              {activeTab === "blindbox" ? "新建盲盒" : "新建规则"}
            </button>
          </div>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
              <Gift size={20} className="text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {blindBoxes.filter((b) => b.isActive).length}
              </div>
              <div className="text-xs text-slate-500">活跃盲盒</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
              <TrendingUp size={20} className="text-emerald-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {blindBoxes
                  .reduce((a, b) => a + b.totalSold, 0)
                  .toLocaleString()}
              </div>
              <div className="text-xs text-slate-500">盲盒总销量</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
              <Coins size={20} className="text-amber-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {pointsRules.filter((r) => r.isActive).length}
              </div>
              <div className="text-xs text-slate-500">积分规则</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
              <Users size={20} className="text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {totalPointsEarn}
              </div>
              <div className="text-xs text-slate-500">日均获取</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex rounded-lg border border-slate-200 bg-white p-1">
          <button
            onClick={() => setActiveTab("points")}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "points"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Coins size={14} />
              积分规则
            </span>
          </button>
          <button
            onClick={() => setActiveTab("blindbox")}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "blindbox"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Gift size={14} />
              盲盒管理
            </span>
          </button>
        </div>

        <div className="relative min-w-[200px] flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="搜索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">全部类型</option>
          {activeTab === "blindbox" ? (
            <>
              <option value="normal">普通</option>
              <option value="rare">稀有</option>
              <option value="legendary">传说</option>
            </>
          ) : (
            <>
              <option value="earn">获取</option>
              <option value="consume">消耗</option>
              <option value="bonus">奖励</option>
            </>
          )}
        </select>
      </div>

      {activeTab === "blindbox" ? (
        <div className="space-y-4">
          {filteredBlindBoxes.map((box) => {
            const categoryBadge = getCategoryBadge(box.category);
            const isExpanded = expandedBox === box.id;
            return (
              <div
                key={box.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div
                  className="flex cursor-pointer items-center justify-between p-4 hover:bg-slate-50/50"
                  onClick={() => setExpandedBox(isExpanded ? null : box.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 text-2xl">
                      {box.coverImage}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-800">{box.name}</h3>
                        <span
                          className={`rounded px-2 py-0.5 text-xs font-medium ${categoryBadge.bg} ${categoryBadge.text}`}
                        >
                          {categoryBadge.label}
                        </span>
                        {!box.isActive && (
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                            已下架
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {box.description}
                      </p>
                      <div className="mt-1.5 flex items-center gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Coins size={12} />
                          {box.price > 0 ? `¥${box.price}` : "免费"}
                          {box.originalPrice > box.price && (
                            <span className="text-slate-300 line-through">
                              ¥{box.originalPrice}
                            </span>
                          )}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users size={12} />
                          {box.totalSold.toLocaleString()} 已售
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {box.startTime} ~ {box.endTime}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBlindBox(box.id);
                      }}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        box.isActive ? "bg-indigo-600" : "bg-slate-200"
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                          box.isActive ? "translate-x-5" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                    {isExpanded ? (
                      <ChevronUp size={20} className="text-slate-400" />
                    ) : (
                      <ChevronDown size={20} className="text-slate-400" />
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/50 p-4">
                    <h4 className="mb-3 text-sm font-bold text-slate-700">
                      奖品配置
                    </h4>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                      {box.items.map((item) => {
                        const rarityBadge = getRarityBadge(item.rarity);
                        return (
                          <div
                            key={item.id}
                            className="rounded-lg border border-slate-200 bg-white p-3"
                          >
                            <div className="mb-2 flex items-center gap-2">
                              <span className="text-xl">{item.icon}</span>
                              <div>
                                <div className="text-sm font-medium text-slate-700">
                                  {item.name}
                                </div>
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${rarityBadge.bg} ${rarityBadge.text}`}
                                >
                                  {rarityBadge.label}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <Percent size={10} />
                                {item.probability}%
                              </span>
                              <span>库存: {item.quantity}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <div className="text-xs text-slate-500">
                        每日限购:{" "}
                        <span className="font-medium text-slate-700">
                          {box.dailyLimit}
                        </span>{" "}
                        个
                      </div>
                      <div className="flex items-center gap-2">
                        <button className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-white">
                          <Edit3 size={12} />
                          编辑
                        </button>
                        <button className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-white">
                          <Copy size={12} />
                          复制
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="grid grid-cols-12 gap-4 border-b border-slate-100 bg-slate-50/50 px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            <div className="col-span-3">规则名称</div>
            <div className="col-span-2 text-center">积分</div>
            <div className="col-span-2 text-center">每日上限</div>
            <div className="col-span-2 text-center">类型</div>
            <div className="col-span-2 text-center">状态</div>
            <div className="col-span-1 text-right">操作</div>
          </div>

          <div className="divide-y divide-slate-50">
            {filteredPointsRules.map((rule) => {
              const categoryBadge = getRuleCategoryBadge(rule.category);
              return (
                <div
                  key={rule.id}
                  className="grid grid-cols-12 items-center gap-4 px-4 py-3 transition-colors hover:bg-slate-50/50"
                >
                  <div className="col-span-3 flex items-center gap-3">
                    <span className="text-xl">{rule.icon}</span>
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        {rule.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        {rule.condition}
                      </div>
                    </div>
                  </div>
                  <div className="col-span-2 text-center">
                    <span
                      className={`text-lg font-bold ${rule.points > 0 ? "text-emerald-600" : "text-red-500"}`}
                    >
                      {rule.points > 0 ? "+" : ""}
                      {rule.points}
                    </span>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="text-sm text-slate-600">
                      {rule.dailyLimit} 次/日
                    </span>
                  </div>
                  <div className="col-span-2 text-center">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${categoryBadge.bg} ${categoryBadge.text}`}
                    >
                      {categoryBadge.label}
                    </span>
                  </div>
                  <div className="col-span-2 text-center">
                    <button
                      onClick={() => togglePointsRule(rule.id)}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                        rule.isActive ? "bg-indigo-600" : "bg-slate-200"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          rule.isActive ? "translate-x-4" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                  <div className="col-span-1 flex justify-end gap-1">
                    <button
                      onClick={() => {
                        setEditingRule(rule);
                      }}
                      className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                      <Edit3 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {editingRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h3 className="font-bold text-slate-800">编辑积分规则</h3>
              <button
                onClick={() => setEditingRule(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle size={20} />
              </button>
            </div>
            <div className="space-y-4 p-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  规则名称
                </label>
                <input
                  type="text"
                  value={editingRule.name}
                  onChange={(e) =>
                    setEditingRule({ ...editingRule, name: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    积分值
                  </label>
                  <input
                    type="number"
                    value={editingRule.points}
                    onChange={(e) =>
                      setEditingRule({
                        ...editingRule,
                        points: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    每日上限
                  </label>
                  <input
                    type="number"
                    value={editingRule.dailyLimit}
                    onChange={(e) =>
                      setEditingRule({
                        ...editingRule,
                        dailyLimit: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  规则类型
                </label>
                <select
                  value={editingRule.category}
                  onChange={(e) =>
                    setEditingRule({
                      ...editingRule,
                      category: e.target.value as any,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="earn">获取</option>
                  <option value="consume">消耗</option>
                  <option value="bonus">奖励</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  触发条件
                </label>
                <input
                  type="text"
                  value={editingRule.condition}
                  onChange={(e) =>
                    setEditingRule({
                      ...editingRule,
                      condition: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  描述说明
                </label>
                <textarea
                  value={editingRule.description}
                  onChange={(e) =>
                    setEditingRule({
                      ...editingRule,
                      description: e.target.value,
                    })
                  }
                  rows={2}
                  className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 px-4 py-3">
              <button
                onClick={() => setEditingRule(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={() => {
                  setPointsRules(
                    pointsRules.map((r) =>
                      r.id === editingRule.id ? editingRule : r,
                    ),
                  );
                  setEditingRule(null);
                  showToast("规则已更新");
                }}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
