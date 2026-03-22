import {
  LayoutDashboard,
  PenTool,
  Wallet,
  FileText,
  Zap,
  Users,
  ShieldCheck,
  LayoutGrid,
  Settings,
  LucideIcon,
  Crown,
  ShoppingCart,
  BookOpen,
  MessageSquare,
  Search,
  Bookmark,
  PieChart,
  Bell,
  Lock,
  Eye,
  Globe,
  HelpCircle,
  CreditCard,
  Upload,
  BarChart3,
  Flag,
  FileSearch,
  Archive,
  Gift,
  Megaphone,
  Image,
  ClipboardList,
  DollarSign,
  Receipt,
  Calculator,
  Shield,
  UserCog,
  Database,
  Activity,
  FileWarning,
  CheckSquare,
  Trash2,
  AlertTriangle,
  Layers,
  Grid,
  Box,
  Puzzle,
  Briefcase,
  Award,
  Star,
  TrendingUp,
  Users2,
  MessageCircle,
  ThumbsUp,
  Share2,
  Download,
  Heart,
  History,
  Settings2,
  Palette,
  Volume2,
  Moon,
  Sun,
  Smartphone,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Clock,
  Filter,
  SortAsc,
  MoreHorizontal,
  Plus,
  Minus,
  Edit3,
  Copy,
  Scissors,
  Link,
  ExternalLink,
  Home,
  Compass,
  Tag,
  Hash,
  AtSign,
  Send,
  Inbox,
  Paperclip,
  FilePlus,
  Folder,
  FolderOpen,
  FileMinus,
  FileX,
  FileCheck,
  FileCode,
  FileJson,
  FileSpreadsheet,
  FileType,
  FileImage,
  FileVideo,
  FileAudio,
  FileArchive,
  FileCog,
  FileSignature,
  FileSearch2,
  FileKey,
  FileLock,
  FileHeart,
  FileStack,
  Files,
  FolderTree,
  FolderPlus,
  FolderMinus,
  FolderX,
  FolderCheck,
  FolderCog,
  FolderHeart,
  Folders,
} from "lucide-react";

export interface Permission {
  id: string;
  name: string;
  desc: string;
  isBasic?: boolean; // 基础权限：注册用户自动拥有，无需申请
  isCreator?: boolean; // 创作者权限：创作者自动拥有，无需申请
}

export interface PermissionModule {
  id: string;
  name: string;
  icon: LucideIcon;
  permissions: Permission[];
}

export const permissionModules: PermissionModule[] = [
  // ==================== 主系统模块 ====================
  {
    id: "home",
    name: "首页",
    icon: Home,
    permissions: [
      {
        id: "home.view",
        name: "访问首页",
        desc: "访问网站首页",
        isBasic: true,
      },
      {
        id: "home.search",
        name: "搜索功能",
        desc: "使用搜索功能查找内容",
        isBasic: true,
      },
      {
        id: "home.recommendations",
        name: "查看推荐",
        desc: "查看首页推荐内容",
        isBasic: true,
      },
    ],
  },
  {
    id: "market",
    name: "资源市场",
    icon: ShoppingCart,
    permissions: [
      {
        id: "market.view",
        name: "浏览市场",
        desc: "浏览资源市场",
        isBasic: true,
      },
      {
        id: "market.search",
        name: "搜索资源",
        desc: "搜索资源市场中的内容",
        isBasic: true,
      },
      {
        id: "market.filter",
        name: "筛选资源",
        desc: "使用筛选功能查找资源",
        isBasic: true,
      },
      {
        id: "market.purchase",
        name: "购买资源",
        desc: "购买资源市场中的资源",
        isBasic: true,
      },
      {
        id: "market.preview",
        name: "预览资源",
        desc: "预览资源内容",
        isBasic: true,
      },
      {
        id: "market.download",
        name: "下载资源",
        desc: "下载已购买的资源",
        isBasic: true,
      },
      {
        id: "market.rate",
        name: "评价资源",
        desc: "对已购买资源进行评价",
        isBasic: true,
      },
      {
        id: "market.favorite",
        name: "收藏资源",
        desc: "收藏感兴趣的资源",
        isBasic: true,
      },
      {
        id: "market.share",
        name: "分享资源",
        desc: "分享资源链接",
        isBasic: true,
      },
    ],
  },
  {
    id: "resource",
    name: "资源管理",
    icon: FileText,
    permissions: [
      {
        id: "resource.view",
        name: "查看资源",
        desc: "查看资源详情",
        isBasic: true,
      },
      {
        id: "resource.create",
        name: "创建资源",
        desc: "创建新的资源",
        isCreator: true,
      },
      {
        id: "resource.edit",
        name: "编辑资源",
        desc: "编辑自己发布的资源",
        isCreator: true,
      },
      {
        id: "resource.delete",
        name: "删除资源",
        desc: "删除自己发布的资源",
        isCreator: true,
      },
      {
        id: "resource.publish",
        name: "发布资源",
        desc: "发布资源到市场",
        isCreator: true,
      },
      {
        id: "resource.unpublish",
        name: "下架资源",
        desc: "下架已发布的资源",
        isCreator: true,
      },
      {
        id: "resource.like",
        name: "点赞资源",
        desc: "点赞喜欢的资源",
        isBasic: true,
      },
      {
        id: "resource.comment",
        name: "评论资源",
        desc: "对资源进行评论",
        isBasic: true,
      },
      {
        id: "resource.report",
        name: "举报资源",
        desc: "举报违规资源",
        isBasic: true,
      },
      {
        id: "resource.download",
        name: "下载资源",
        desc: "下载资源文件",
        isBasic: true,
      },
    ],
  },
  {
    id: "bounty",
    name: "悬赏中心",
    icon: Briefcase,
    permissions: [
      {
        id: "bounty.view",
        name: "查看悬赏",
        desc: "浏览悬赏列表",
        isBasic: true,
      },
      {
        id: "bounty.create",
        name: "发布悬赏",
        desc: "发布新的悬赏任务",
        isBasic: true,
      },
      {
        id: "bounty.edit",
        name: "编辑悬赏",
        desc: "编辑自己发布的悬赏",
        isBasic: true,
      },
      {
        id: "bounty.delete",
        name: "删除悬赏",
        desc: "删除自己发布的悬赏",
        isBasic: true,
      },
      {
        id: "bounty.accept",
        name: "接受悬赏",
        desc: "接受悬赏任务",
        isBasic: true,
      },
      {
        id: "bounty.submit",
        name: "提交成果",
        desc: "提交悬赏完成成果",
        isBasic: true,
      },
      {
        id: "bounty.review",
        name: "审核成果",
        desc: "审核悬赏提交的成果",
        isBasic: true,
      },
      {
        id: "bounty.reward",
        name: "发放赏金",
        desc: "发放悬赏赏金",
        isBasic: true,
      },
      {
        id: "bounty.comment",
        name: "悬赏评论",
        desc: "对悬赏进行评论",
        isBasic: true,
      },
      {
        id: "bounty.follow",
        name: "关注悬赏",
        desc: "关注感兴趣的悬赏",
        isBasic: true,
      },
    ],
  },
  {
    id: "community",
    name: "社区",
    icon: Users2,
    permissions: [
      {
        id: "community.view",
        name: "浏览社区",
        desc: "浏览社区内容",
        isBasic: true,
      },
      {
        id: "community.post",
        name: "发布帖子",
        desc: "在社区发布帖子",
        isBasic: true,
      },
      {
        id: "community.comment",
        name: "评论帖子",
        desc: "对帖子进行评论",
        isBasic: true,
      },
      {
        id: "community.like",
        name: "点赞帖子",
        desc: "点赞喜欢的帖子",
        isBasic: true,
      },
      {
        id: "community.share",
        name: "分享帖子",
        desc: "分享帖子到外部",
        isBasic: true,
      },
      {
        id: "community.follow",
        name: "关注用户",
        desc: "关注其他用户",
        isBasic: true,
      },
      {
        id: "community.message",
        name: "私信用户",
        desc: "发送私信给其他用户",
        isBasic: true,
      },
      {
        id: "community.report",
        name: "举报内容",
        desc: "举报违规内容",
        isBasic: true,
      },
    ],
  },
  {
    id: "lego",
    name: "知识乐高",
    icon: Puzzle,
    permissions: [
      {
        id: "lego.view",
        name: "查看乐高",
        desc: "查看知识乐高内容",
        isBasic: true,
      },
      {
        id: "lego.create",
        name: "创建乐高",
        desc: "创建知识乐高片段",
        isCreator: true,
      },
      {
        id: "lego.edit",
        name: "编辑乐高",
        desc: "编辑自己的乐高片段",
        isCreator: true,
      },
      {
        id: "lego.delete",
        name: "删除乐高",
        desc: "删除自己的乐高片段",
        isCreator: true,
      },
      {
        id: "lego.assemble",
        name: "组装乐高",
        desc: "组装知识乐高片段",
        isBasic: true,
      },
      {
        id: "lego.share",
        name: "分享乐高",
        desc: "分享乐高片段",
        isBasic: true,
      },
      {
        id: "lego.collect",
        name: "收藏乐高",
        desc: "收藏乐高片段",
        isBasic: true,
      },
    ],
  },

  // ==================== 工作台模块 ====================
  {
    id: "workspace",
    name: "工作台",
    icon: LayoutDashboard,
    permissions: [
      {
        id: "workspace.view",
        name: "访问工作台",
        desc: "访问个人工作台",
        isBasic: true,
      },
      {
        id: "workspace.overview",
        name: "数据概览",
        desc: "查看工作台数据概览",
        isBasic: true,
      },
      {
        id: "workspace.tasks",
        name: "我的任务",
        desc: "查看和处理任务",
        isBasic: true,
      },
      {
        id: "workspace.notifications",
        name: "消息通知",
        desc: "查看消息通知",
        isBasic: true,
      },
      {
        id: "workspace.shortcuts",
        name: "快捷入口",
        desc: "使用快捷功能入口",
        isBasic: true,
      },
    ],
  },
  {
    id: "profile",
    name: "个人中心",
    icon: UserCog,
    permissions: [
      {
        id: "profile.view",
        name: "查看资料",
        desc: "查看个人资料",
        isBasic: true,
      },
      {
        id: "profile.edit",
        name: "编辑资料",
        desc: "编辑个人资料",
        isBasic: true,
      },
      {
        id: "profile.avatar",
        name: "修改头像",
        desc: "修改个人头像",
        isBasic: true,
      },
      {
        id: "profile.password",
        name: "修改密码",
        desc: "修改登录密码",
        isBasic: true,
      },
      {
        id: "profile.bind",
        name: "账号绑定",
        desc: "绑定手机、邮箱等",
        isBasic: true,
      },
      {
        id: "profile.verify",
        name: "实名认证",
        desc: "进行实名认证",
        isBasic: true,
      },
    ],
  },
  {
    id: "content",
    name: "内容管理",
    icon: FileText,
    permissions: [
      {
        id: "content.my",
        name: "我的内容",
        desc: "查看自己发布的内容",
        isBasic: true,
      },
      {
        id: "content.drafts",
        name: "草稿箱",
        desc: "管理内容草稿",
        isCreator: true,
      },
      {
        id: "content.published",
        name: "已发布",
        desc: "查看已发布内容",
        isCreator: true,
      },
      {
        id: "content.pending",
        name: "审核中",
        desc: "查看审核中的内容",
        isCreator: true,
      },
      {
        id: "content.rejected",
        name: "未通过",
        desc: "查看未通过审核的内容",
        isCreator: true,
      },
      {
        id: "content.analytics",
        name: "内容统计",
        desc: "查看内容数据统计",
        isCreator: true,
      },
      {
        id: "content.comments",
        name: "评论管理",
        desc: "管理内容评论",
        isCreator: true,
      },
    ],
  },
  {
    id: "wallet",
    name: "我的钱包",
    icon: Wallet,
    permissions: [
      {
        id: "wallet.view",
        name: "查看钱包",
        desc: "查看钱包余额",
        isBasic: true,
      },
      {
        id: "wallet.recharge",
        name: "账户充值",
        desc: "充值账户余额",
        isBasic: true,
      },
      {
        id: "wallet.withdraw",
        name: "余额提现",
        desc: "提现余额到银行卡",
        isBasic: true,
      },
      {
        id: "wallet.records",
        name: "交易记录",
        desc: "查看交易记录",
        isBasic: true,
      },
      {
        id: "wallet.cards",
        name: "银行卡",
        desc: "管理银行卡信息",
        isBasic: true,
      },
      {
        id: "wallet.coupons",
        name: "优惠券",
        desc: "查看和使用优惠券",
        isBasic: true,
      },
    ],
  },
  {
    id: "earnings",
    name: "收益中心",
    icon: DollarSign,
    permissions: [
      {
        id: "earnings.view",
        name: "查看收益",
        desc: "查看收益概览",
        isCreator: true,
      },
      {
        id: "earnings.sales",
        name: "销售收益",
        desc: "查看资源销售收益",
        isCreator: true,
      },
      {
        id: "earnings.bounty",
        name: "悬赏收益",
        desc: "查看悬赏完成收益",
        isCreator: true,
      },
      {
        id: "earnings.reward",
        name: "奖励收益",
        desc: "查看平台奖励收益",
        isCreator: true,
      },
      {
        id: "earnings.withdraw",
        name: "收益提现",
        desc: "提现收益到钱包",
        isCreator: true,
      },
      {
        id: "earnings.statement",
        name: "收益报表",
        desc: "查看收益详细报表",
        isCreator: true,
      },
      {
        id: "earnings.tax",
        name: "税务管理",
        desc: "管理税务信息",
        isCreator: true,
      },
    ],
  },
  {
    id: "favorites",
    name: "我的收藏",
    icon: Bookmark,
    permissions: [
      {
        id: "favorites.view",
        name: "查看收藏",
        desc: "查看收藏的内容",
        isBasic: true,
      },
      {
        id: "favorites.add",
        name: "添加收藏",
        desc: "添加内容到收藏",
        isBasic: true,
      },
      {
        id: "favorites.remove",
        name: "取消收藏",
        desc: "取消收藏内容",
        isBasic: true,
      },
      {
        id: "favorites.organize",
        name: "整理收藏",
        desc: "整理收藏夹",
        isBasic: true,
      },
      {
        id: "favorites.export",
        name: "导出收藏",
        desc: "导出收藏列表",
        isBasic: true,
      },
    ],
  },
  {
    id: "history",
    name: "浏览历史",
    icon: History,
    permissions: [
      {
        id: "history.view",
        name: "查看历史",
        desc: "查看浏览历史",
        isBasic: true,
      },
      {
        id: "history.clear",
        name: "清空历史",
        desc: "清空浏览历史",
        isBasic: true,
      },
      {
        id: "history.delete",
        name: "删除记录",
        desc: "删除单条历史记录",
        isBasic: true,
      },
    ],
  },
  {
    id: "messages",
    name: "消息中心",
    icon: MessageSquare,
    permissions: [
      {
        id: "messages.view",
        name: "查看消息",
        desc: "查看消息列表",
        isBasic: true,
      },
      {
        id: "messages.send",
        name: "发送消息",
        desc: "发送消息给其他用户",
        isBasic: true,
      },
      {
        id: "messages.reply",
        name: "回复消息",
        desc: "回复收到的消息",
        isBasic: true,
      },
      {
        id: "messages.delete",
        name: "删除消息",
        desc: "删除消息",
        isBasic: true,
      },
      {
        id: "messages.read",
        name: "标记已读",
        desc: "标记消息为已读",
        isBasic: true,
      },
      {
        id: "messages.settings",
        name: "消息设置",
        desc: "设置消息通知偏好",
        isBasic: true,
      },
    ],
  },
  {
    id: "tasks",
    name: "任务中心",
    icon: CheckSquare,
    permissions: [
      {
        id: "tasks.view",
        name: "查看任务",
        desc: "查看任务列表",
        isBasic: true,
      },
      {
        id: "tasks.daily",
        name: "每日任务",
        desc: "完成每日任务",
        isBasic: true,
      },
      {
        id: "tasks.newbie",
        name: "新手任务",
        desc: "完成新手引导任务",
        isBasic: true,
      },
      {
        id: "tasks.achievement",
        name: "成就任务",
        desc: "完成成就任务",
        isBasic: true,
      },
      {
        id: "tasks.claim",
        name: "领取奖励",
        desc: "领取任务奖励",
        isBasic: true,
      },
    ],
  },
  {
    id: "vip",
    name: "会员中心",
    icon: Crown,
    permissions: [
      {
        id: "vip.view",
        name: "查看会员中心",
        desc: "访问会员中心页面",
        isBasic: true,
      },
      {
        id: "vip.purchase",
        name: "购买会员",
        desc: "购买会员资格",
        isBasic: true,
      },
      {
        id: "vip.renew",
        name: "续费会员",
        desc: "续费会员资格",
        isBasic: true,
      },
      {
        id: "vip.upgrade",
        name: "升级会员",
        desc: "升级会员等级",
        isBasic: true,
      },
      {
        id: "vip.privileges",
        name: "会员特权",
        desc: "使用会员特权功能",
        isBasic: true,
      },
      {
        id: "vip.history",
        name: "会员记录",
        desc: "查看会员购买记录",
        isBasic: true,
      },
      {
        id: "vip.manage",
        name: "管理会员",
        desc: "管理会员等级和权限",
      },
    ],
  },
  {
    id: "settings",
    name: "设置中心",
    icon: Settings,
    permissions: [
      {
        id: "settings.general",
        name: "通用设置",
        desc: "通用功能设置",
        isBasic: true,
      },
      {
        id: "settings.privacy",
        name: "隐私设置",
        desc: "隐私相关设置",
        isBasic: true,
      },
      {
        id: "settings.notifications",
        name: "通知设置",
        desc: "消息通知设置",
        isBasic: true,
      },
      {
        id: "settings.theme",
        name: "主题设置",
        desc: "界面主题设置",
        isBasic: true,
      },
      {
        id: "settings.language",
        name: "语言设置",
        desc: "界面语言设置",
        isBasic: true,
      },
      {
        id: "settings.security",
        name: "安全设置",
        desc: "账号安全设置",
        isBasic: true,
      },
    ],
  },
  {
    id: "creator",
    name: "创作者中心",
    icon: PenTool,
    permissions: [
      {
        id: "creator.apply",
        name: "申请入驻",
        desc: "申请成为创作者",
        isBasic: true,
      },
      {
        id: "creator.status",
        name: "审核状态",
        desc: "查看创作者申请状态",
        isBasic: true,
      },
      {
        id: "creator.dashboard",
        name: "创作者面板",
        desc: "访问创作者面板",
        isCreator: true,
      },
      {
        id: "creator.upload",
        name: "上传资源",
        desc: "上传资源到平台",
        isCreator: true,
      },
      {
        id: "creator.analytics",
        name: "数据分析",
        desc: "查看创作者数据分析",
        isCreator: true,
      },
      {
        id: "creator.fans",
        name: "粉丝管理",
        desc: "管理粉丝关系",
        isCreator: true,
      },
      {
        id: "creator.income",
        name: "收入管理",
        desc: "管理创作者收入",
        isCreator: true,
      },
      {
        id: "creator.manage",
        name: "内容管理",
        desc: "管理已发布的内容",
        isCreator: true,
      },
      {
        id: "creator.draft",
        name: "草稿箱",
        desc: "管理未发布的内容草稿",
        isCreator: true,
      },
      {
        id: "creator.comments",
        name: "评论管理",
        desc: "管理作品评论和互动",
        isCreator: true,
      },
    ],
  },

  // ==================== 管理员后台模块 ====================
  {
    id: "admin_dashboard",
    name: "管理仪表盘",
    icon: BarChart3,
    permissions: [
      {
        id: "admin_dashboard.view",
        name: "查看仪表盘",
        desc: "查看管理仪表盘",
      },
      {
        id: "admin_dashboard.stats",
        name: "数据统计",
        desc: "查看平台统计数据",
      },
      {
        id: "admin_dashboard.analytics",
        name: "数据分析",
        desc: "进行数据分析",
      },
      {
        id: "admin_dashboard.realtime",
        name: "实时监控",
        desc: "实时监控平台状态",
      },
      { id: "admin_dashboard.export", name: "导出报表", desc: "导出数据报表" },
    ],
  },
  {
    id: "admin_user",
    name: "用户管理",
    icon: Users,
    permissions: [
      { id: "admin_user.list", name: "用户列表", desc: "查看所有用户" },
      { id: "admin_user.detail", name: "用户详情", desc: "查看用户详细信息" },
      { id: "admin_user.create", name: "创建用户", desc: "创建新用户" },
      { id: "admin_user.edit", name: "编辑用户", desc: "编辑用户信息" },
      { id: "admin_user.delete", name: "删除用户", desc: "删除用户账号" },
      { id: "admin_user.ban", name: "封禁用户", desc: "封禁用户账号" },
      { id: "admin_user.unban", name: "解封用户", desc: "解封用户账号" },
      { id: "admin_user.roles", name: "角色管理", desc: "管理用户角色" },
      { id: "admin_user.permissions", name: "权限分配", desc: "分配用户权限" },
      { id: "admin_user.verify", name: "实名审核", desc: "审核用户实名认证" },
      { id: "admin_user.export", name: "导出用户", desc: "导出用户数据" },
      { id: "admin_user.batch", name: "批量操作", desc: "批量操作用户" },
      { id: "admin_user.risk", name: "风险用户", desc: "查看风险用户" },
      { id: "admin_user.creators", name: "创作者管理", desc: "管理创作者" },
    ],
  },
  {
    id: "admin_content",
    name: "内容管理",
    icon: FileText,
    permissions: [
      { id: "admin_content.list", name: "内容列表", desc: "查看所有内容" },
      { id: "admin_content.detail", name: "内容详情", desc: "查看内容详情" },
      {
        id: "admin_content.audit",
        name: "内容审核",
        desc: "审核用户发布的内容",
      },
      { id: "admin_content.approve", name: "通过审核", desc: "通过内容审核" },
      { id: "admin_content.reject", name: "拒绝审核", desc: "拒绝内容审核" },
      { id: "admin_content.delete", name: "删除内容", desc: "删除违规内容" },
      { id: "admin_content.featured", name: "推荐内容", desc: "推荐优质内容" },
      { id: "admin_content.category", name: "分类管理", desc: "管理内容分类" },
      { id: "admin_content.tag", name: "标签管理", desc: "管理内容标签" },
      { id: "admin_content.report", name: "举报处理", desc: "处理内容举报" },
      { id: "admin_content.takedown", name: "下架内容", desc: "下架违规内容" },
      { id: "admin_content.appeal", name: "申诉处理", desc: "处理内容申诉" },
    ],
  },
  {
    id: "admin_resource",
    name: "资源管理",
    icon: Archive,
    permissions: [
      { id: "admin_resource.list", name: "资源列表", desc: "查看所有资源" },
      { id: "admin_resource.audit", name: "资源审核", desc: "审核上传的资源" },
      { id: "admin_resource.approve", name: "通过审核", desc: "通过资源审核" },
      { id: "admin_resource.reject", name: "拒绝审核", desc: "拒绝资源审核" },
      { id: "admin_resource.delete", name: "删除资源", desc: "删除违规资源" },
      { id: "admin_resource.featured", name: "推荐资源", desc: "推荐优质资源" },
      { id: "admin_resource.category", name: "分类管理", desc: "管理资源分类" },
      {
        id: "admin_resource.file_types",
        name: "文件类型",
        desc: "管理文件类型",
      },
    ],
  },
  {
    id: "admin_bounty",
    name: "悬赏管理",
    icon: Briefcase,
    permissions: [
      { id: "admin_bounty.list", name: "悬赏列表", desc: "查看所有悬赏" },
      { id: "admin_bounty.audit", name: "悬赏审核", desc: "审核悬赏任务" },
      { id: "admin_bounty.manage", name: "悬赏管理", desc: "管理悬赏任务" },
      { id: "admin_bounty.dispute", name: "纠纷处理", desc: "处理悬赏纠纷" },
      { id: "admin_bounty.category", name: "分类管理", desc: "管理悬赏分类" },
    ],
  },
  {
    id: "admin_finance",
    name: "财务管理",
    icon: DollarSign,
    permissions: [
      { id: "admin_finance.overview", name: "财务概览", desc: "查看财务概览" },
      { id: "admin_finance.orders", name: "订单管理", desc: "管理所有订单" },
      {
        id: "admin_finance.withdrawals",
        name: "提现审核",
        desc: "审核提现申请",
      },
      { id: "admin_finance.payments", name: "支付管理", desc: "管理支付方式" },
      { id: "admin_finance.ledger", name: "资金流水", desc: "查看资金流水" },
      {
        id: "admin_finance.reconciliation",
        name: "财务对账",
        desc: "进行财务对账",
      },
      { id: "admin_finance.refund", name: "退款处理", desc: "处理退款申请" },
      { id: "admin_finance.invoice", name: "发票管理", desc: "管理发票" },
      { id: "admin_finance.points", name: "积分管理", desc: "管理积分规则" },
    ],
  },
  {
    id: "admin_vip",
    name: "VIP管理",
    icon: Crown,
    permissions: [
      { id: "admin_vip.levels", name: "等级管理", desc: "管理VIP等级" },
      { id: "admin_vip.members", name: "会员管理", desc: "管理VIP会员" },
      { id: "admin_vip.orders", name: "订单管理", desc: "管理VIP订单" },
      { id: "admin_vip.privileges", name: "特权管理", desc: "管理VIP特权" },
      { id: "admin_vip.config", name: "配置管理", desc: "管理VIP配置" },
    ],
  },
  {
    id: "admin_operation",
    name: "运营管理",
    icon: Megaphone,
    permissions: [
      {
        id: "admin_operation.banner",
        name: "Banner管理",
        desc: "管理首页Banner",
      },
      {
        id: "admin_operation.announcement",
        name: "公告管理",
        desc: "管理系统公告",
      },
      {
        id: "admin_operation.notification",
        name: "通知管理",
        desc: "管理推送通知",
      },
      {
        id: "admin_operation.activity",
        name: "活动管理",
        desc: "管理运营活动",
      },
      { id: "admin_operation.coupon", name: "优惠券", desc: "管理优惠券" },
      {
        id: "admin_operation.points_rule",
        name: "积分规则",
        desc: "管理积分规则",
      },
    ],
  },
  {
    id: "admin_report",
    name: "举报风控",
    icon: Flag,
    permissions: [
      { id: "admin_report.list", name: "举报列表", desc: "查看举报列表" },
      { id: "admin_report.handle", name: "处理举报", desc: "处理用户举报" },
      { id: "admin_report.blacklist", name: "黑名单", desc: "管理黑名单" },
      { id: "admin_report.sensitive", name: "敏感词", desc: "管理敏感词" },
      { id: "admin_report.risk", name: "风险监控", desc: "监控风险行为" },
      { id: "admin_report.audit_log", name: "审核日志", desc: "查看审核日志" },
    ],
  },
  {
    id: "admin_system",
    name: "系统设置",
    icon: Settings,
    permissions: [
      { id: "admin_system.config", name: "基础配置", desc: "系统基础配置" },
      { id: "admin_system.security", name: "安全设置", desc: "系统安全设置" },
      { id: "admin_system.roles", name: "角色管理", desc: "管理系统角色" },
      {
        id: "admin_system.permissions",
        name: "权限管理",
        desc: "管理系统权限",
      },
      { id: "admin_system.status", name: "状态配置", desc: "管理用户状态配置" },
      { id: "admin_system.risk", name: "风险配置", desc: "管理风险等级配置" },
      { id: "admin_system.logs", name: "操作日志", desc: "查看操作日志" },
      {
        id: "admin_system.permission_logs",
        name: "权限日志",
        desc: "查看权限变更日志",
      },
      { id: "admin_system.backup", name: "数据备份", desc: "管理系统备份" },
      { id: "admin_system.agreements", name: "协议管理", desc: "管理用户协议" },
    ],
  },
  {
    id: "admin_analytics",
    name: "数据分析",
    icon: PieChart,
    permissions: [
      { id: "admin_analytics.users", name: "用户分析", desc: "分析用户数据" },
      { id: "admin_analytics.content", name: "内容分析", desc: "分析内容数据" },
      { id: "admin_analytics.finance", name: "财务分析", desc: "分析财务数据" },
      {
        id: "admin_analytics.behavior",
        name: "行为分析",
        desc: "分析用户行为",
      },
      {
        id: "admin_analytics.retention",
        name: "留存分析",
        desc: "分析用户留存",
      },
    ],
  },
  {
    id: "admin_category",
    name: "分类管理",
    icon: Grid,
    permissions: [
      { id: "admin_category.list", name: "分类列表", desc: "查看所有分类" },
      { id: "admin_category.create", name: "创建分类", desc: "创建新分类" },
      { id: "admin_category.edit", name: "编辑分类", desc: "编辑分类信息" },
      { id: "admin_category.delete", name: "删除分类", desc: "删除分类" },
      { id: "admin_category.sort", name: "排序分类", desc: "调整分类排序" },
    ],
  },
];

// 获取所有基础权限ID列表
export const getBasicPermissionIds = (): string[] => {
  const basicPermissions: string[] = [];
  permissionModules.forEach((module) => {
    module.permissions.forEach((permission) => {
      if (permission.isBasic) {
        basicPermissions.push(permission.id);
      }
    });
  });
  return basicPermissions;
};

// 获取所有创作者权限ID列表
export const getCreatorPermissionIds = (): string[] => {
  const creatorPermissions: string[] = [];
  permissionModules.forEach((module) => {
    module.permissions.forEach((permission) => {
      if (permission.isCreator) {
        creatorPermissions.push(permission.id);
      }
    });
  });
  return creatorPermissions;
};

// 检查是否是基础权限
export const isBasicPermission = (permissionId: string): boolean => {
  for (const module of permissionModules) {
    for (const permission of module.permissions) {
      if (permission.id === permissionId && permission.isBasic) {
        return true;
      }
    }
  }
  return false;
};

// 检查是否是创作者权限
export const isCreatorPermission = (permissionId: string): boolean => {
  for (const module of permissionModules) {
    for (const permission of module.permissions) {
      if (permission.id === permissionId && permission.isCreator) {
        return true;
      }
    }
  }
  return false;
};

// 获取权限信息
export const getPermissionInfo = (
  permissionId: string,
): Permission | undefined => {
  for (const module of permissionModules) {
    for (const permission of module.permissions) {
      if (permission.id === permissionId) {
        return permission;
      }
    }
  }
  return undefined;
};

// 获取需要申请的权限（非基础权限且非创作者权限）
export const getPermissionsNeedingRequest = (): Permission[] => {
  const permissions: Permission[] = [];
  permissionModules.forEach((module) => {
    module.permissions.forEach((permission) => {
      if (!permission.isBasic && !permission.isCreator) {
        permissions.push(permission);
      }
    });
  });
  return permissions;
};
