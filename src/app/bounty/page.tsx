"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import PermissionGuard from "@/components/PermissionGuard";
import PermissionRequestModal from "@/components/PermissionRequestModal";
import { getCurrentUser } from "@/actions/user";
import { useAuth } from "@/components/auth/AuthProvider";
import { checkPermission } from "@/hooks/usePermission";
import {
  getBountiesAction,
  createBountyAction,
  joinBountyAction,
  withdrawBountyAction,
  increaseBountyAction,
  updateBountyAction,
  getBountyDetailAction,
} from "@/actions/bounty";
import { toast } from "sonner";
import {
  Coins,
  Flame,
  Clock,
  Users,
  Search,
  Plus,
  ChevronRight,
  Sparkles,
  Target,
  Zap,
  Crown,
  MessageCircle,
  X,
  Loader2,
  TrendingUp,
  Gift,
  Award,
  Eye,
  MessageSquare,
  HelpCircle,
  CircleHelp,
  FileText,
  Lightbulb,
  Wallet,
  AlertCircle,
  CheckCircle2,
  MoreVertical,
  Edit3,
  Trash2,
  ArrowUpCircle,
  Calendar,
} from "lucide-react";

interface Bounty {
  id: number;
  title: string;
  content: string | null;
  bountyAmount: number;
  bountyCurrency: string;
  bountyJoined: number;
  status: string;
  type: string;
  createdAt: string;
  updatedAt?: string;
  deadline?: string | null;
  authorName: string;
  authorAvatar: string;
  views?: number;
  comments?: number;
  tags?: string[];
  user?: {
    id: string;
    username: string;
    userProfile?: {
      nickname: string | null;
      avatar: string | null;
      points?: number;
    } | null;
  } | null;
}

const typeConfig: Record<
  string,
  { label: string; icon: React.ReactElement; color: string; desc: string }
> = {
  help: {
    label: "技术求助",
    icon: <HelpCircle className="h-5 w-5" />,
    color: "from-blue-500 to-cyan-500",
    desc: "遇到技术难题，寻求大牛解答",
  },
  resource: {
    label: "资源求购",
    icon: <FileText className="h-5 w-5" />,
    color: "from-purple-500 to-pink-500",
    desc: "寻找特定资料、模板、源码",
  },
  question: {
    label: "经验问答",
    icon: <Lightbulb className="h-5 w-5" />,
    color: "from-amber-500 to-orange-500",
    desc: "咨询行业经验、求职建议",
  },
  challenge: {
    label: "挑战任务",
    icon: <Zap className="h-5 w-5" />,
    color: "from-red-500 to-rose-500",
    desc: "发布编程挑战、算法题",
  },
};

// 图标组件包装器
function IconComponent({
  icon,
  className,
}: {
  icon: React.ReactElement;
  className?: string;
}) {
  return React.cloneElement(icon, { className } as any);
}

// 模拟数据补充
const mockBounties: Bounty[] = [
  {
    id: 1,
    title: "急求：微信支付V3完整对接封装类 (Node.js)",
    content:
      "业务催得紧，需要一份已经过生产环境验证的微信支付 V3 完整封装代码，包含回调验签、退款等逻辑。",
    bountyAmount: 1500,
    bountyCurrency: "points",
    bountyJoined: 4,
    status: "open",
    type: "help",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    authorName: "全栈老李",
    authorAvatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=1",
    views: 328,
    comments: 4,
    tags: ["Node.js", "支付接口", "后端"],
  },
  {
    id: 2,
    title: "求一份 B端后台管理系统的高级 Figma 模板",
    content:
      "不要烂大街的 Ant Design 默认样式，需要有设计感、偏现代 SaaS 风格的完整组件库。",
    bountyAmount: 800,
    bountyCurrency: "points",
    bountyJoined: 12,
    status: "open",
    type: "resource",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    authorName: "UI/UX设计喵",
    authorAvatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=2",
    views: 856,
    comments: 12,
    tags: ["Figma", "SaaS", "UI设计"],
  },
  {
    id: 3,
    title: "谁有某跳动最新内部 DevOps 效能度量指标体系？",
    content:
      "仅限内部经验交流材料。重点关注代码提交率、千行 Bug 率等具体指标是怎么定义和拉取的。",
    bountyAmount: 3000,
    bountyCurrency: "points",
    bountyJoined: 2,
    status: "open",
    type: "question",
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    authorName: "架构师之路",
    authorAvatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=3",
    views: 1205,
    comments: 2,
    tags: ["DevOps", "研发效能", "大厂经验"],
  },
  {
    id: 4,
    title: "高并发抢购场景下，Redis + Lua 的防超卖最佳实践",
    content:
      "遇到了极小概率的超卖问题，求一份绝对严谨的 Lua 脚本源码及架构说明，能压测通过即采纳。",
    bountyAmount: 500,
    bountyCurrency: "points",
    bountyJoined: 8,
    status: "closed",
    type: "challenge",
    createdAt: new Date(Date.now() - 345600000).toISOString(),
    authorName: "CodeMonkey",
    authorAvatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=4",
    views: 642,
    comments: 8,
    tags: ["Redis", "高并发", "架构"],
  },
];

// 推荐标签
const suggestedTags = [
  "前端",
  "后端",
  "Node.js",
  "React",
  "Vue",
  "Python",
  "Java",
  "数据库",
  "算法",
  "UI设计",
  "产品经理",
  "面试",
  "求职",
];

export default function BountyHallPage() {
  const router = useRouter();
  const { requireAuth } = useAuth();
  const [user, setUser] = useState<any>(null);
  const [userPoints, setUserPoints] = useState(0);
  const [bounties, setBounties] = useState<Bounty[]>(mockBounties);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeSort, setActiveSort] = useState("newest");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  // 创建悬赏表单
  const [newBounty, setNewBounty] = useState({
    title: "",
    content: "",
    bountyAmount: 50,
    type: "help",
    tags: [] as string[],
    deadline: "7" as string, // 默认7天
    customDeadline: "",
    urgency: "normal", // 紧急程度: urgent, normal, low
    contact: "", // 联系方式
    isPublic: true, // 是否公开
    attachmentRequired: false, // 是否需要附件
    // 类型特定字段
    techField: "",
    techStack: "",
    resourceType: "",
    formatRequirement: "",
    industry: "",
    experienceYears: "",
    difficulty: "",
    completionRequirement: "",
  });

  // 管理悬赏相关状态
  const [managingBounty, setManagingBounty] = useState<Bounty | null>(null);
  const [showManageModal, setShowManageModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showIncreaseModal, setShowIncreaseModal] = useState(false);
  const [additionalAmount, setAdditionalAmount] = useState(0);
  const [editForm, setEditForm] = useState({
    title: "",
    content: "",
    type: "help",
    deadline: "" as string,
  });

  // 表单验证
  const [validation, setValidation] = useState({
    title: { valid: true, message: "" },
    content: { valid: true, message: "" },
    tags: { valid: true, message: "" },
    deadline: { valid: true, message: "" },
    urgency: { valid: true, message: "" },
    contact: { valid: true, message: "" },
    bountyAmount: { valid: true, message: "" },
  });

  useEffect(() => {
    const init = async () => {
      const userRes = await getCurrentUser();
      if (userRes.success && userRes.user) {
        setUser(userRes.user);
        // 获取用户积分
        if (userRes.user.userProfile?.points) {
          setUserPoints(userRes.user.userProfile.points);
        }
      }
      await loadBounties();
      setLoading(false);
    };
    init();
  }, []);

  const loadBounties = async () => {
    const res = await getBountiesAction(
      activeFilter === "all" ? undefined : activeFilter,
      activeSort,
    );
    if (res.success && res.data) {
      const realBounties = res.data.map((b: Bounty) => ({
        ...b,
        views: Math.floor(Math.random() * 1000) + 100,
        comments: b.bountyJoined,
        tags:
          b.type === "help"
            ? ["求助"]
            : b.type === "resource"
              ? ["资源"]
              : ["问答"],
      }));
      // 过滤掉与真实数据ID重复的模拟数据
      const realIds = realBounties.map((b: Bounty) => b.id);
      const filteredMockBounties = mockBounties.filter(
        (b) => !realIds.includes(b.id),
      );
      setBounties([...filteredMockBounties, ...realBounties]);
    }
  };

  useEffect(() => {
    if (!loading) {
      loadBounties();
    }
  }, [activeFilter, activeSort]);

  // 验证表单
  const validateForm = () => {
    const newValidation = {
      title: {
        valid: newBounty.title.trim().length >= 5,
        message: newBounty.title.trim().length < 5 ? "标题至少需要5个字符" : "",
      },
      content: {
        valid: newBounty.content.trim().length >= 10,
        message:
          newBounty.content.trim().length < 10 ? "描述至少需要10个字符" : "",
      },
      tags: {
        valid: newBounty.tags.length > 0,
        message: newBounty.tags.length === 0 ? "请至少选择一个标签" : "",
      },
      deadline: {
        valid: newBounty.deadline !== "" || newBounty.customDeadline !== "",
        message: "请设置悬赏有效期",
      },
      urgency: {
        valid: newBounty.urgency !== "",
        message: "请选择紧急程度",
      },
      contact: {
        valid: newBounty.contact.trim().length > 0,
        message: "请填写联系方式",
      },
      bountyAmount: {
        valid: newBounty.bountyAmount >= 0,
        message: "请设置合理的悬赏金额",
      },
    };
    setValidation(newValidation);
    return Object.values(newValidation).every((v) => v.valid);
  };

  const handleCreateBounty = async () => {
    if (!user) {
      toast.error("请先登录");
      router.push("/?login=true");
      return;
    }

    if (!validateForm()) {
      toast.error("请完善表单信息");
      return;
    }

    if (newBounty.bountyAmount > 0 && newBounty.bountyAmount > userPoints) {
      toast.error("积分不足，请先充值");
      return;
    }

    setIsSubmitting(true);
    try {
      // 计算截止时间
      const deadline = new Date();
      const days = newBounty.customDeadline
        ? parseInt(newBounty.customDeadline)
        : parseInt(newBounty.deadline);
      deadline.setDate(deadline.getDate() + days);

      const res = await createBountyAction(
        user.id,
        newBounty.title,
        newBounty.content,
        newBounty.bountyAmount,
        newBounty.type,
        deadline,
      );

      if (res.success) {
        toast.success("悬赏发布成功！");
        setShowCreateModal(false);
        setNewBounty({
          title: "",
          content: "",
          bountyAmount: 50,
          type: "help",
          tags: [],
          deadline: "7",
          customDeadline: "",
          urgency: "normal",
          contact: "",
          isPublic: true,
          attachmentRequired: false,
          techField: "",
          techStack: "",
          resourceType: "",
          formatRequirement: "",
          industry: "",
          experienceYears: "",
          difficulty: "",
          completionRequirement: "",
        });
        // 更新用户积分
        if (newBounty.bountyAmount > 0) {
          setUserPoints((prev) => prev - newBounty.bountyAmount);
        }
        loadBounties();
      } else {
        toast.error(res.message || "发布失败");
      }
    } catch (error) {
      toast.error("发布失败，请重试");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJoinBounty = async (bountyId: number) => {
    if (!user) {
      toast.error("请先登录");
      router.push("/?login=true");
      return;
    }

    const res = await joinBountyAction(bountyId, user.id);
    if (res.success) {
      toast.success("已参与悬赏！");
      loadBounties();
    } else {
      toast.error(res.message || "参与失败");
    }
  };

  // 打开管理弹窗
  const openManageModal = (bounty: Bounty) => {
    setManagingBounty(bounty);
    setShowManageModal(true);
  };

  // 撤回悬赏
  const handleWithdrawBounty = async () => {
    if (!managingBounty || !user) return;

    const confirmed = window.confirm(
      "确定要撤回这个悬赏吗？积分将退还到您的账户。",
    );
    if (!confirmed) return;

    const res = await withdrawBountyAction(managingBounty.id, user.id);
    if (res.success) {
      toast.success(res.message);
      setShowManageModal(false);
      setManagingBounty(null);
      loadBounties();
      // 更新用户积分
      setUserPoints((prev) => prev + managingBounty.bountyAmount);
    } else {
      toast.error(res.message || "撤回失败");
    }
  };

  // 打开编辑弹窗
  const openEditModal = () => {
    if (!managingBounty) return;
    setEditForm({
      title: managingBounty.title,
      content: managingBounty.content || "",
      type: managingBounty.type,
      deadline: managingBounty.deadline
        ? new Date(managingBounty.deadline).toISOString().split("T")[0]
        : "",
    });
    setShowManageModal(false);
    setShowEditModal(true);
  };

  // 保存编辑
  const handleSaveEdit = async () => {
    if (!managingBounty || !user) return;

    const res = await updateBountyAction(managingBounty.id, user.id, {
      title: editForm.title,
      content: editForm.content,
      type: editForm.type,
      deadline: editForm.deadline ? new Date(editForm.deadline) : null,
    });

    if (res.success) {
      toast.success(res.message);
      setShowEditModal(false);
      setManagingBounty(null);
      loadBounties();
    } else {
      toast.error(res.message || "更新失败");
    }
  };

  // 打开追加悬赏弹窗
  const openIncreaseModal = () => {
    setAdditionalAmount(0);
    setShowManageModal(false);
    setShowIncreaseModal(true);
  };

  // 追加悬赏
  const handleIncreaseBounty = async () => {
    if (!managingBounty || !user || additionalAmount <= 0) return;

    if (additionalAmount > userPoints) {
      toast.error("积分不足，请先充值");
      return;
    }

    const res = await increaseBountyAction(
      managingBounty.id,
      user.id,
      additionalAmount,
    );

    if (res.success) {
      toast.success(res.message);
      setShowIncreaseModal(false);
      setManagingBounty(null);
      setUserPoints((prev) => prev - additionalAmount);
      loadBounties();
    } else {
      toast.error(res.message || "追加失败");
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    return "刚刚";
  };

  // 计算剩余时间
  const getRemainingTime = (deadlineStr?: string | null) => {
    if (!deadlineStr) return null;
    const deadline = new Date(deadlineStr);
    const now = new Date();
    const diff = deadline.getTime() - now.getTime();

    if (diff <= 0) return "已过期";

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days > 0) return `剩余 ${days}天${hours}小时`;
    if (hours > 0) return `剩余 ${hours}小时`;
    return "即将过期";
  };

  // 添加/移除标签
  const toggleTag = (tag: string) => {
    setNewBounty((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag].slice(0, 5), // 最多5个标签
    }));
  };

  // 过滤和搜索
  const filteredBounties = bounties
    .filter((bounty) => {
      if (activeFilter === "open") return bounty.status === "open";
      if (activeFilter === "closed") return bounty.status === "closed";
      if (activeFilter === "high") return bounty.bountyAmount >= 1000;
      return true;
    })
    .filter((bounty) => {
      if (!searchQuery) return true;
      return (
        bounty.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bounty.content?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });

  const totalReward = bounties.reduce((sum, b) => sum + b.bountyAmount, 0);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="flex animate-pulse flex-col items-center gap-3">
          <Coins className="h-10 w-10 text-amber-400" />
          <p className="text-sm font-medium text-slate-400">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50/20 to-orange-50/10">
      <Navbar />

      {/* 权限申请弹窗 */}
      <PermissionRequestModal
        isOpen={showPermissionModal}
        onClose={() => setShowPermissionModal(false)}
        permissionId="bounty:create"
        permissionName="发布悬赏"
        onSuccess={() => {
          setShowPermissionModal(false);
          window.open("/bounty/create", "_blank");
        }}
      />

      {/* Hero 区域 */}
      <div className="relative overflow-hidden bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 pt-[72px]">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-yellow-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4 py-8">
          <div className="flex items-center justify-between">
            {/* 左侧标题区 */}
            <div className="flex-1">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 backdrop-blur-sm">
                <Crown className="h-4 w-4 text-white" />
                <span className="text-xs font-bold text-white">
                  知识悬赏大厅
                </span>
              </div>
              <h1 className="mb-2 text-2xl font-black text-white drop-shadow-lg">
                用知识，换取对等价值
              </h1>
              <p className="text-sm text-white/80">
                遇到瓶颈？发布悬赏求助全网大佬。游刃有余？揭榜解惑赢取丰厚积分。
              </p>
            </div>

            {/* 右侧统计+按钮 */}
            <div className="flex items-center gap-4">
              {/* 总金额卡片 */}
              <div className="rounded-2xl bg-white/20 px-6 py-4 backdrop-blur-sm">
                <div className="mb-1 text-xs text-white/70">奖金池总额</div>
                <div className="flex items-baseline gap-1">
                  <Coins className="h-5 w-5 text-amber-300" />
                  <span className="text-2xl font-black text-white">
                    {totalReward.toLocaleString()}
                  </span>
                  <span className="text-sm text-white/70">积分(PT)</span>
                </div>
              </div>

              {/* 发布按钮 */}
              <div
                onClick={async () => {
                  const hasAuth = requireAuth(() => {}, "请先登录后发布悬赏");
                  if (!hasAuth) return;

                  // 检查权限
                  const permissionResult =
                    await checkPermission("bounty:create");
                  if (!permissionResult.hasPermission) {
                    // 没有权限，显示权限申请弹窗
                    setShowPermissionModal(true);
                    return;
                  }

                  // 有权限，在新页签打开创建页面
                  window.open("/bounty/create", "_blank");
                }}
                className="flex cursor-pointer items-center gap-2 rounded-xl bg-white px-5 py-4 text-sm font-bold text-amber-600 shadow-lg transition-all hover:scale-105 hover:shadow-xl"
              >
                <Plus className="h-5 w-5" />
                发布悬赏
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="mx-auto max-w-6xl px-4 py-6">
        {/* 工具栏 */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* 筛选标签 */}
            {[
              { id: "all", label: "全部悬赏", icon: <TrendingUp size={14} /> },
              { id: "high", label: "高额急单", icon: <Flame size={14} /> },
              { id: "open", label: "进行中", icon: <Clock size={14} /> },
              { id: "closed", label: "已结束", icon: <Award size={14} /> },
            ].map((filter) => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                  activeFilter === filter.id
                    ? "bg-amber-500 text-white shadow-md"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-amber-50 hover:text-amber-600"
                }`}
              >
                {filter.icon}
                {filter.label}
              </button>
            ))}
          </div>

          {/* 搜索框 */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索感兴趣的悬赏..."
                className="h-9 w-64 rounded-full border border-slate-200 bg-white pl-9 pr-4 text-xs outline-none transition-all focus:border-amber-300 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            <select
              value={activeSort}
              onChange={(e) => setActiveSort(e.target.value)}
              className="h-9 rounded-full border border-slate-200 bg-white px-4 text-xs font-medium text-slate-600 outline-none focus:border-amber-300"
            >
              <option value="newest">最新发布</option>
              <option value="amount_high">赏金最高</option>
              <option value="amount_low">赏金最低</option>
              <option value="joined">最多参与</option>
            </select>
          </div>
        </div>

        {/* 悬赏列表 - 双列布局 */}
        {filteredBounties.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-16">
            <Gift className="mb-4 h-12 w-12 text-slate-200" />
            <h3 className="mb-1 text-base font-bold text-slate-600">
              暂无悬赏
            </h3>
            <p className="mb-4 text-sm text-slate-400">
              成为第一个发布悬赏的人吧
            </p>
            <PermissionGuard
              permission="bounty:create"
              fallback={
                <div className="flex cursor-not-allowed items-center gap-1.5 rounded-lg bg-gray-200 px-4 py-2 text-sm font-bold text-gray-400">
                  <Plus size={16} />
                  发布悬赏
                </div>
              }
            >
              <div
                onClick={() => window.open("/bounty/create", "_blank")}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-white"
              >
                <Plus size={16} />
                发布悬赏
              </div>
            </PermissionGuard>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredBounties.map((bounty) => (
              <div
                key={bounty.id}
                className="group relative overflow-hidden rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:border-amber-200 hover:shadow-md"
              >
                {/* 状态标签 */}
                <div
                  className={`absolute right-4 top-4 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    bounty.status === "open"
                      ? "bg-emerald-100 text-emerald-600"
                      : bounty.status === "expired"
                        ? "bg-orange-100 text-orange-600"
                        : bounty.status === "withdrawn"
                          ? "bg-red-100 text-red-600"
                          : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {bounty.status === "open"
                    ? "招募中"
                    : bounty.status === "expired"
                      ? "已过期"
                      : bounty.status === "withdrawn"
                        ? "已撤回"
                        : "已结束"}
                </div>

                {/* 管理按钮 - 仅发布者可见 */}
                {user &&
                  bounty.user?.id === user.id &&
                  bounty.status === "open" && (
                    <button
                      onClick={() => openManageModal(bounty)}
                      className="absolute right-4 top-12 flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-all hover:bg-amber-100 hover:text-amber-600"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  )}

                {/* 作者信息 */}
                <div className="mb-3 flex items-center gap-2">
                  <img
                    src={bounty.authorAvatar}
                    alt={bounty.authorName}
                    className="h-8 w-8 rounded-full object-cover ring-2 ring-slate-100"
                  />
                  <div>
                    <div className="text-sm font-bold text-slate-700">
                      {bounty.authorName}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {formatTime(bounty.createdAt)}
                    </div>
                  </div>
                </div>

                {/* 标题 */}
                <h3 className="mb-2 line-clamp-1 text-base font-bold text-slate-800 transition-colors group-hover:text-amber-600">
                  {bounty.title}
                </h3>

                {/* 描述 */}
                <p className="mb-3 line-clamp-2 text-sm leading-relaxed text-slate-500">
                  {bounty.content || "暂无详细描述"}
                </p>

                {/* 标签 */}
                {bounty.tags && bounty.tags.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-1.5">
                    {bounty.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* 底部信息 */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                  {/* 悬赏金额 */}
                  <div>
                    <div className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Bounty Reward
                    </div>
                    <div className="flex items-center gap-1">
                      <Coins className="h-4 w-4 text-amber-500" />
                      <span className="text-lg font-black text-amber-600">
                        {bounty.bountyAmount}
                      </span>
                    </div>
                  </div>

                  {/* 统计数据 */}
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Eye size={12} />
                      {bounty.views || 0}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare size={12} />
                      {bounty.comments || bounty.bountyJoined}
                    </span>
                    {bounty.deadline && (
                      <span
                        className={`flex items-center gap-1 ${
                          bounty.status === "open" &&
                          new Date(bounty.deadline) < new Date()
                            ? "text-red-500"
                            : ""
                        }`}
                      >
                        <Clock size={12} />
                        {getRemainingTime(bounty.deadline)}
                      </span>
                    )}
                  </div>

                  {/* 操作按钮 */}
                  <button
                    onClick={() => router.push(`/bounty/${bounty.id}`)}
                    className="flex items-center gap-1 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-slate-800"
                  >
                    去揭榜
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 创建悬赏弹窗 - 融合版简洁设计 */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => {
            setShowCreateModal(false);
            setNewBounty({
              title: "",
              content: "",
              bountyAmount: 50,
              type: "help",
              tags: [],
              deadline: "7",
              customDeadline: "",
              urgency: "normal",
              contact: "",
              isPublic: true,
              attachmentRequired: false,
              techField: "",
              techStack: "",
              resourceType: "",
              formatRequirement: "",
              industry: "",
              experienceYears: "",
              difficulty: "",
              completionRequirement: "",
            });
          }}
        >
          <div
            className="relative flex max-h-[85vh] w-full max-w-[500px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 头部 - shrink-0 */}
            <div className="shrink-0 border-b border-slate-100 p-5">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewBounty({
                    title: "",
                    content: "",
                    bountyAmount: 50,
                    type: "help",
                    tags: [],
                    deadline: "7",
                    customDeadline: "",
                    urgency: "normal",
                    contact: "",
                    isPublic: true,
                    attachmentRequired: false,
                    techField: "",
                    techStack: "",
                    resourceType: "",
                    formatRequirement: "",
                    industry: "",
                    experienceYears: "",
                    difficulty: "",
                    completionRequirement: "",
                  });
                }}
                className="absolute right-4 top-4 rounded-full bg-slate-50 p-1.5 text-slate-400 transition-colors hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="text-center">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md">
                  <CircleHelp className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-black text-slate-800">
                  全网求助悬赏
                </h3>
                <p className="text-[11px] text-slate-500">
                  重赏之下，必有大牛为你解答！
                </p>
              </div>
            </div>

            {/* 内容区 - flex-1 overflow-y-auto */}
            <div className="custom-scrollbar flex-1 overflow-y-auto p-5">
              <div className="space-y-4">
                {/* 类型选择 */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-700">
                    悬赏类型
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(typeConfig).map(([key, config]) => (
                      <button
                        key={key}
                        onClick={() =>
                          setNewBounty({ ...newBounty, type: key })
                        }
                        className={`flex items-center gap-2 rounded-lg border p-2.5 text-left transition-all ${
                          newBounty.type === key
                            ? "border-amber-500 bg-amber-50"
                            : "border-slate-200 hover:border-amber-300 hover:bg-amber-50/30"
                        }`}
                      >
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-r ${config.color} text-white`}
                        >
                          <IconComponent
                            icon={config.icon}
                            className="h-3.5 w-3.5"
                          />
                        </div>
                        <div>
                          <div className="text-[11px] font-bold text-slate-700">
                            {config.label}
                          </div>
                          <div className="text-[9px] text-slate-400">
                            {config.desc.slice(0, 6)}...
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 类型特定字段 */}
                {newBounty.type === "help" && (
                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-700">
                        技术领域 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newBounty.techField}
                        onChange={(e) =>
                          setNewBounty({
                            ...newBounty,
                            techField: e.target.value,
                          })
                        }
                        placeholder="例：前端、后端、移动端等"
                        className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium outline-none transition-all focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-700">
                        技术栈 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newBounty.techStack}
                        onChange={(e) =>
                          setNewBounty({
                            ...newBounty,
                            techStack: e.target.value,
                          })
                        }
                        placeholder="例：React、Node.js、Python等"
                        className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium outline-none transition-all focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
                      />
                    </div>
                  </div>
                )}

                {newBounty.type === "resource" && (
                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-700">
                        资源类型 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newBounty.resourceType}
                        onChange={(e) =>
                          setNewBounty({
                            ...newBounty,
                            resourceType: e.target.value,
                          })
                        }
                        placeholder="例：文档、代码、模板、数据集等"
                        className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium outline-none transition-all focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-700">
                        格式要求 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newBounty.formatRequirement}
                        onChange={(e) =>
                          setNewBounty({
                            ...newBounty,
                            formatRequirement: e.target.value,
                          })
                        }
                        placeholder="例：PDF、Word、Excel、代码文件等"
                        className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium outline-none transition-all focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
                      />
                    </div>
                  </div>
                )}

                {newBounty.type === "question" && (
                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-700">
                        行业领域 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newBounty.industry}
                        onChange={(e) =>
                          setNewBounty({
                            ...newBounty,
                            industry: e.target.value,
                          })
                        }
                        placeholder="例：互联网、金融、教育、医疗等"
                        className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium outline-none transition-all focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-700">
                        经验年限 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newBounty.experienceYears}
                        onChange={(e) =>
                          setNewBounty({
                            ...newBounty,
                            experienceYears: e.target.value,
                          })
                        }
                        placeholder="例：3年以上、5年以上等"
                        className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium outline-none transition-all focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
                      />
                    </div>
                  </div>
                )}

                {newBounty.type === "challenge" && (
                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-700">
                        难度等级 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newBounty.difficulty}
                        onChange={(e) =>
                          setNewBounty({
                            ...newBounty,
                            difficulty: e.target.value,
                          })
                        }
                        placeholder="例：初级、中级、高级、专家级"
                        className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium outline-none transition-all focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-700">
                        完成要求 <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        value={newBounty.completionRequirement}
                        onChange={(e) =>
                          setNewBounty({
                            ...newBounty,
                            completionRequirement: e.target.value,
                          })
                        }
                        placeholder="详细描述任务完成的具体要求和验收标准..."
                        rows={2}
                        className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs font-medium outline-none transition-all focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
                      />
                    </div>
                  </div>
                )}

                {/* 标题 */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-700">
                    需求一句话标题
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newBounty.title}
                    onChange={(e) => {
                      setNewBounty({ ...newBounty, title: e.target.value });
                      if (e.target.value.trim().length >= 5) {
                        setValidation({
                          ...validation,
                          title: { valid: true, message: "" },
                        });
                      }
                    }}
                    placeholder="例：求一份2026年XX行业尽调报告..."
                    className={`h-9 w-full rounded-lg border px-3 text-xs font-medium outline-none transition-all focus:ring-2 focus:ring-amber-100 ${
                      validation.title.valid
                        ? "border-slate-200 bg-slate-50 focus:border-amber-500 focus:bg-white"
                        : "border-red-300 bg-red-50 focus:border-red-500"
                    }`}
                  />
                  {!validation.title.valid && (
                    <p className="text-[10px] text-red-500">
                      {validation.title.message}
                    </p>
                  )}
                </div>

                {/* 详细描述 */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-700">
                    详细描述补充 <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={newBounty.content}
                    onChange={(e) => {
                      setNewBounty({ ...newBounty, content: e.target.value });
                      if (e.target.value.trim().length >= 10) {
                        setValidation({
                          ...validation,
                          content: { valid: true, message: "" },
                        });
                      }
                    }}
                    placeholder="请详细描述您需要的资料格式、特定年份或解答要求..."
                    rows={3}
                    className={`w-full resize-none rounded-lg border px-3 py-2 text-xs font-medium outline-none transition-all focus:ring-2 focus:ring-amber-100 ${
                      validation.content.valid
                        ? "border-slate-200 bg-slate-50 focus:border-amber-500 focus:bg-white"
                        : "border-red-300 bg-red-50 focus:border-red-500"
                    }`}
                  />
                  {!validation.content.valid && (
                    <p className="text-[10px] text-red-500">
                      {validation.content.message}
                    </p>
                  )}
                </div>

                {/* 标签选择 */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-700">
                    添加标签（最多5个） <span className="text-red-500">*</span>
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestedTags.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => {
                          toggleTag(tag);
                          setValidation({
                            ...validation,
                            tags: { valid: true, message: "" },
                          });
                        }}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-medium transition-all ${
                          newBounty.tags.includes(tag)
                            ? "bg-amber-500 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-amber-100 hover:text-amber-600"
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                  {newBounty.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {newBounty.tags.map((tag) => (
                        <span
                          key={tag}
                          className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700"
                        >
                          {tag}
                          <button
                            onClick={() => toggleTag(tag)}
                            className="hover:text-amber-900"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  {!validation.tags.valid && (
                    <p className="text-[10px] text-red-500">
                      {validation.tags.message}
                    </p>
                  )}
                </div>

                {/* 紧急程度 */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-700">
                    紧急程度 <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      {
                        value: "low",
                        label: "不急",
                        icon: "😊",
                        color: "bg-slate-100 text-slate-600",
                      },
                      {
                        value: "normal",
                        label: "正常",
                        icon: "🙂",
                        color: "bg-blue-100 text-blue-600",
                      },
                      {
                        value: "urgent",
                        label: "加急",
                        icon: "🔥",
                        color: "bg-red-100 text-red-600",
                      },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => {
                          setNewBounty({ ...newBounty, urgency: option.value });
                          setValidation({
                            ...validation,
                            urgency: { valid: true, message: "" },
                          });
                        }}
                        className={`flex flex-col items-center gap-1 rounded-lg border p-2 transition-all ${
                          newBounty.urgency === option.value
                            ? `border-amber-500 bg-amber-50 ${option.color}`
                            : "border-slate-200 hover:border-amber-300 hover:bg-amber-50/30"
                        }`}
                      >
                        <span className="text-lg">{option.icon}</span>
                        <span className="text-[9px] font-bold">
                          {option.label}
                        </span>
                      </button>
                    ))}
                  </div>
                  {!validation.urgency.valid && (
                    <p className="text-[10px] text-red-500">
                      {validation.urgency.message}
                    </p>
                  )}
                </div>

                {/* 联系方式 */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-700">
                    联系方式 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newBounty.contact}
                    onChange={(e) => {
                      setNewBounty({ ...newBounty, contact: e.target.value });
                      if (e.target.value.trim().length > 0) {
                        setValidation({
                          ...validation,
                          contact: { valid: true, message: "" },
                        });
                      }
                    }}
                    placeholder="微信/邮箱/电话等"
                    className={`h-9 w-full rounded-lg border px-3 text-xs font-medium outline-none transition-all focus:ring-2 focus:ring-amber-100 ${
                      validation.contact.valid
                        ? "border-slate-200 bg-slate-50 focus:border-amber-500 focus:bg-white"
                        : "border-red-300 bg-red-50 focus:border-red-500"
                    }`}
                  />
                  <p className="text-[10px] text-slate-400">
                    仅接受者可见，方便后续沟通
                  </p>
                  {!validation.contact.valid && (
                    <p className="text-[10px] text-red-500">
                      {validation.contact.message}
                    </p>
                  )}
                </div>

                {/* 附加选项 */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <label className="text-[11px] font-bold text-slate-700">
                    附加选项
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newBounty.isPublic}
                        onChange={(e) =>
                          setNewBounty({
                            ...newBounty,
                            isPublic: e.target.checked,
                          })
                        }
                        className="h-3.5 w-3.5 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                      />
                      <span className="text-[10px] text-slate-600">
                        公开悬赏（所有人可见）
                      </span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newBounty.attachmentRequired}
                        onChange={(e) =>
                          setNewBounty({
                            ...newBounty,
                            attachmentRequired: e.target.checked,
                          })
                        }
                        className="h-3.5 w-3.5 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                      />
                      <span className="text-[10px] text-slate-600">
                        需要提供文件/资料
                      </span>
                    </label>
                  </div>
                </div>

                {/* 截止时间 */}
                <div className="space-y-2">
                  <label className="flex items-center gap-1 text-[11px] font-bold text-slate-700">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    悬赏有效期 <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { value: "3", label: "3天" },
                      { value: "7", label: "7天" },
                      { value: "15", label: "15天" },
                      { value: "30", label: "30天" },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => {
                          setNewBounty({
                            ...newBounty,
                            deadline: option.value,
                            customDeadline: "",
                          });
                          setValidation({
                            ...validation,
                            deadline: { valid: true, message: "" },
                          });
                        }}
                        className={`rounded-lg py-1.5 text-[10px] font-bold transition-all ${
                          newBounty.deadline === option.value &&
                          newBounty.customDeadline === ""
                            ? "bg-amber-500 text-white shadow-sm"
                            : "border border-slate-200 bg-white text-slate-600 hover:border-amber-300"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-700">
                      自定义有效期（天）
                    </label>
                    <input
                      type="number"
                      value={newBounty.customDeadline}
                      onChange={(e) => {
                        const value = e.target.value;
                        setNewBounty({
                          ...newBounty,
                          customDeadline: value,
                          deadline: value ? "" : newBounty.deadline,
                        });
                        if (
                          value &&
                          parseInt(value) > 0 &&
                          parseInt(value) <= 30
                        ) {
                          setValidation({
                            ...validation,
                            deadline: { valid: true, message: "" },
                          });
                        }
                      }}
                      min="1"
                      max="30"
                      placeholder="1-30天"
                      className={`h-9 w-full rounded-lg border px-3 text-xs font-medium outline-none transition-all focus:ring-2 focus:ring-amber-100 ${
                        validation.deadline.valid
                          ? "border-slate-200 bg-slate-50 focus:border-amber-500 focus:bg-white"
                          : "border-red-300 bg-red-50 focus:border-red-500"
                      }`}
                    />
                    <p className="text-[10px] text-slate-400">
                      自定义有效期不能超过30天
                    </p>
                    {!validation.deadline.valid && (
                      <p className="text-[10px] text-red-500">
                        {validation.deadline.message}
                      </p>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400">
                    超过有效期后悬赏将自动关闭，积分将退还给您
                  </p>
                </div>

                {/* 赏金设置 */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <label className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                    <span>
                      诚意悬赏（知阁积分）{" "}
                      <span className="text-red-500">*</span>
                    </span>
                    <span className="text-[10px] font-normal text-slate-400">
                      可用余额: {userPoints}
                    </span>
                  </label>

                  {/* 快捷选择 */}
                  <div className="grid grid-cols-5 gap-2">
                    {[0, 10, 50, 100, 200].map((amount) => (
                      <button
                        key={amount}
                        onClick={() => {
                          setNewBounty({ ...newBounty, bountyAmount: amount });
                          setValidation({
                            ...validation,
                            bountyAmount: { valid: true, message: "" },
                          });
                        }}
                        className={`rounded-lg py-2 text-[10px] font-bold transition-all ${
                          newBounty.bountyAmount === amount
                            ? "bg-amber-500 text-white shadow-sm"
                            : amount === 0
                              ? "border border-slate-200 bg-white text-slate-500 hover:border-amber-300"
                              : "border border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:text-amber-600"
                        }`}
                      >
                        {amount === 0 ? "无悬赏" : `${amount}`}
                      </button>
                    ))}
                  </div>

                  {/* 自定义输入 */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500">
                      或自定义：
                    </span>
                    <div className="relative flex-1">
                      <input
                        type="number"
                        value={newBounty.bountyAmount || ""}
                        onChange={(e) => {
                          const value = Number(e.target.value || 0);
                          setNewBounty({
                            ...newBounty,
                            bountyAmount: value,
                          });
                          if (value >= 0) {
                            setValidation({
                              ...validation,
                              bountyAmount: { valid: true, message: "" },
                            });
                          }
                        }}
                        min={0}
                        placeholder="输入积分数量"
                        className={`w-full rounded-lg border px-3 py-2 text-[10px] font-medium outline-none transition-all focus:ring-2 focus:ring-amber-100 ${
                          validation.bountyAmount.valid
                            ? "border-slate-200 bg-slate-50 focus:border-amber-500 focus:bg-white"
                            : "border-red-300 bg-red-50 focus:border-red-500"
                        }`}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                        积分
                      </span>
                    </div>
                  </div>
                  {!validation.bountyAmount.valid && (
                    <p className="text-[10px] text-red-500">
                      {validation.bountyAmount.message}
                    </p>
                  )}

                  {/* 积分不足提示 */}
                  {newBounty.bountyAmount > userPoints && (
                    <div className="flex items-center gap-1.5 rounded-md bg-red-50 px-2 py-1.5 text-[10px] text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      积分不足，
                      <button
                        onClick={() => router.push("/dashboard/wallet")}
                        className="font-bold underline"
                      >
                        去充值
                      </button>
                    </div>
                  )}
                </div>
                {/* 悬赏小贴士 */}
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="mb-1 flex items-center gap-1 text-[10px] font-bold text-slate-600">
                    <Sparkles className="h-3 w-3 text-amber-500" />
                    悬赏小贴士
                  </p>
                  <ul className="ml-4 list-disc space-y-0.5 text-[9px] text-slate-500">
                    <li>设置合理赏金能更快获得优质回答</li>
                    <li>赏金将在采纳答案后自动发放</li>
                    <li>超期无人回答，赏金自动退回</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* 底部按钮区 - shrink-0 */}
            <div className="shrink-0 border-t border-slate-100 p-5">
              <button
                onClick={handleCreateBounty}
                disabled={isSubmitting || newBounty.bountyAmount > userPoints}
                className="flex h-10 w-full items-center justify-center rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-xs font-black text-white shadow-lg shadow-orange-500/20 transition-all hover:scale-[1.02] hover:shadow-orange-500/40 disabled:scale-100 disabled:opacity-70"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <span className="flex items-center gap-1.5">
                    <Crown className="h-4 w-4" />
                    {newBounty.bountyAmount > 0
                      ? `立即发布悬赏帖 · ${newBounty.bountyAmount}积分`
                      : "立即发布悬赏帖"}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 管理悬赏弹窗 */}
      {showManageModal && managingBounty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h3 className="text-base font-bold text-slate-800">管理悬赏</h3>
              <button
                onClick={() => {
                  setShowManageModal(false);
                  setManagingBounty(null);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5">
              {/* 悬赏信息 */}
              <div className="mb-5 rounded-xl bg-slate-50 p-4">
                <h4 className="mb-1 line-clamp-1 text-sm font-bold text-slate-700">
                  {managingBounty.title}
                </h4>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Coins className="h-3.5 w-3.5 text-amber-500" />
                  <span className="font-bold text-amber-600">
                    {managingBounty.bountyAmount}
                  </span>
                  <span>积分</span>
                  {managingBounty.deadline && (
                    <>
                      <span className="mx-1">·</span>
                      <Clock className="h-3.5 w-3.5" />
                      <span>{getRemainingTime(managingBounty.deadline)}</span>
                    </>
                  )}
                </div>
              </div>

              {/* 操作选项 */}
              <div className="space-y-2">
                <button
                  onClick={openEditModal}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-amber-300 hover:bg-amber-50"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                    <Edit3 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-700">
                      编辑信息
                    </div>
                    <div className="text-xs text-slate-400">
                      修改标题、描述、截止时间
                    </div>
                  </div>
                </button>

                <button
                  onClick={openIncreaseModal}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-amber-300 hover:bg-amber-50"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                    <ArrowUpCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-700">
                      追加赏金
                    </div>
                    <div className="text-xs text-slate-400">
                      提高赏金吸引更多回答
                    </div>
                  </div>
                </button>

                <button
                  onClick={handleWithdrawBounty}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-red-300 hover:bg-red-50"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 text-red-600">
                    <Trash2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-700">
                      撤回悬赏
                    </div>
                    <div className="text-xs text-slate-400">
                      关闭悬赏并退还积分
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 编辑悬赏弹窗 */}
      {showEditModal && managingBounty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* 头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4">
              <h3 className="text-base font-bold text-slate-800">编辑悬赏</h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setManagingBounty(null);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 内容 */}
            <div className="flex-1 overflow-y-auto p-5">
              <div className="space-y-4">
                {/* 标题 */}
                <div>
                  <label className="mb-2 text-sm font-bold text-slate-700">
                    需求标题
                  </label>
                  <input
                    type="text"
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm({ ...editForm, title: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition-all focus:border-amber-300 focus:bg-white focus:ring-2 focus:ring-amber-100"
                  />
                </div>

                {/* 描述 */}
                <div>
                  <label className="mb-2 text-sm font-bold text-slate-700">
                    详细描述
                  </label>
                  <textarea
                    value={editForm.content}
                    onChange={(e) =>
                      setEditForm({ ...editForm, content: e.target.value })
                    }
                    rows={4}
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition-all focus:border-amber-300 focus:bg-white focus:ring-2 focus:ring-amber-100"
                  />
                </div>

                {/* 类型 */}
                <div>
                  <label className="mb-2 text-sm font-bold text-slate-700">
                    悬赏类型
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(typeConfig).map(([key, config]) => (
                      <button
                        key={key}
                        onClick={() => setEditForm({ ...editForm, type: key })}
                        className={`flex items-center gap-2 rounded-xl border-2 p-3 text-left transition-all ${
                          editForm.type === key
                            ? "border-amber-500 bg-amber-50"
                            : "border-slate-100 hover:border-amber-200"
                        }`}
                      >
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-r ${config.color} text-white`}
                        >
                          <IconComponent
                            icon={config.icon}
                            className="h-4 w-4"
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-700">
                          {config.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 截止时间 */}
                <div>
                  <label className="mb-2 flex items-center gap-1 text-sm font-bold text-slate-700">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    截止时间
                  </label>
                  <input
                    type="date"
                    value={editForm.deadline}
                    onChange={(e) =>
                      setEditForm({ ...editForm, deadline: e.target.value })
                    }
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition-all focus:border-amber-300 focus:bg-white focus:ring-2 focus:ring-amber-100"
                  />
                  <p className="mt-1 text-[10px] text-slate-400">
                    超过截止时间后悬赏将自动关闭
                  </p>
                </div>
              </div>
            </div>

            {/* 底部按钮 */}
            <div className="flex shrink-0 gap-3 border-t border-slate-100 p-5">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setShowManageModal(true);
                }}
                className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-600 transition-all hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={!editForm.title.trim()}
                className="flex-[2] rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-sm font-bold text-white shadow-md shadow-amber-200 transition-all hover:shadow-lg disabled:opacity-50"
              >
                保存修改
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 追加悬赏弹窗 */}
      {showIncreaseModal && managingBounty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h3 className="text-base font-bold text-slate-800">追加赏金</h3>
              <button
                onClick={() => {
                  setShowIncreaseModal(false);
                  setManagingBounty(null);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5">
              {/* 当前赏金 */}
              <div className="mb-5 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 p-4">
                <div className="text-xs text-slate-500">当前赏金</div>
                <div className="flex items-center gap-1">
                  <Coins className="h-5 w-5 text-amber-500" />
                  <span className="text-2xl font-black text-amber-600">
                    {managingBounty.bountyAmount}
                  </span>
                  <span className="text-sm text-slate-400">积分</span>
                </div>
              </div>

              {/* 可用余额 */}
              <div className="mb-4 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="text-xs text-slate-500">可用余额</span>
                <div className="flex items-center gap-1">
                  <Coins className="h-3.5 w-3.5 text-amber-500" />
                  <span className="text-sm font-bold text-slate-700">
                    {userPoints}
                  </span>
                </div>
              </div>

              {/* 追加金额 */}
              <div className="mb-5">
                <label className="mb-2 text-sm font-bold text-slate-700">
                  追加金额
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[10, 50, 100, 200].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setAdditionalAmount(amount)}
                      className={`rounded-xl py-2 text-xs font-bold transition-all ${
                        additionalAmount === amount
                          ? "bg-amber-500 text-white shadow-md"
                          : "border border-slate-200 bg-white text-slate-600 hover:border-amber-300"
                      }`}
                    >
                      {amount}积分
                    </button>
                  ))}
                </div>
                <div className="mt-3">
                  <div className="relative">
                    <input
                      type="number"
                      value={additionalAmount || ""}
                      onChange={(e) =>
                        setAdditionalAmount(Number(e.target.value))
                      }
                      min={1}
                      placeholder="自定义金额"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-12 text-sm outline-none transition-all focus:border-amber-300 focus:bg-white focus:ring-2 focus:ring-amber-100"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                      积分
                    </span>
                  </div>
                </div>
              </div>

              {/* 积分不足提示 */}
              {additionalAmount > userPoints && (
                <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                  <AlertCircle className="h-4 w-4" />
                  积分不足，
                  <button
                    onClick={() => router.push("/dashboard/wallet")}
                    className="font-bold underline"
                  >
                    去充值
                  </button>
                </div>
              )}

              {/* 按钮 */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowIncreaseModal(false);
                    setShowManageModal(true);
                  }}
                  className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-600 transition-all hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  onClick={handleIncreaseBounty}
                  disabled={
                    additionalAmount <= 0 || additionalAmount > userPoints
                  }
                  className="flex-[2] rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-sm font-bold text-white shadow-md shadow-amber-200 transition-all hover:shadow-lg disabled:opacity-50"
                >
                  确认追加
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
