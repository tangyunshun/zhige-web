"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  Crown,
  Star,
  Shield,
  Sparkles,
  Zap,
  Download,
  UploadCloud,
  Users,
  BookOpen,
  Gift,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Lock,
  Clock,
  Coins,
  BarChart3,
  Heart,
  Trophy,
  Calendar,
  CreditCard,
  DollarSign,
  Award,
  Target,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Rocket,
  Gem,
  RocketIcon,
  HandHeart,
  Wallet,
  PiggyBank,
  Megaphone,
  PartyPopper,
  Loader,
} from "lucide-react";
import { toast } from "sonner";

interface VipPlan {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  duration: string;
  features: string[];
  icon: React.ReactNode;
  color: string;
  gradient: string;
  isPopular?: boolean;
  description: string;
  badge?: string;
}

interface VipPrivilege {
  name: string;
  value?: any;
  description?: string;
  category?: string;
}

interface VipLevelData {
  id: number;
  name: string;
  level: number;
  price: number;
  duration: number;
  privileges: (string | VipPrivilege)[];
  discount: number;
  isActive: boolean;
}

interface VipFaq {
  id: number;
  q: string;
  a: string;
}

interface UserMembership {
  id: string;
  levelId: number;
  levelName: string;
  level: number;
  startDate: string;
  endDate: string;
  status: string;
  autoRenew: boolean;
  daysRemaining: number;
}

interface PaymentMethod {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
}

interface VipOrder {
  id: string;
  levelName: string;
  duration: number;
  amount: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
}

export default function VipPage() {
  const router = useRouter();
  const { requireAuth, user, refreshUser } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // 从数据库获取的数据状态
  const [vipLevels, setVipLevels] = useState<VipLevelData[]>([]);
  const [faqs, setFaqs] = useState<VipFaq[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 会员权益数据 - 从数据库获取
  const [memberBenefits, setMemberBenefits] = useState([
    {
      title: "无限下载",
      desc: "无限制下载所有资源",
      bg: "bg-gradient-to-br from-amber-500 to-orange-500",
      color: "text-white",
      icon: <Download size={24} />,
    },
    {
      title: "AI智能助手",
      desc: "享受AI智能助手服务",
      bg: "bg-gradient-to-br from-indigo-500 to-purple-500",
      color: "text-white",
      icon: <Zap size={24} />,
    },
    {
      title: "优先客服",
      desc: "享受优先客服支持",
      bg: "bg-gradient-to-br from-emerald-500 to-teal-500",
      color: "text-white",
      icon: <Users size={24} />,
    },
    {
      title: "专属资源",
      desc: "访问VIP专属资源",
      bg: "bg-gradient-to-br from-blue-500 to-cyan-500",
      color: "text-white",
      icon: <Gift size={24} />,
    },
  ]);

  const vipTestimonials = [
    {
      name: "张小明",
      role: "软件工程师",
      content: "成为会员后，下载速度快了很多，而且有很多专属资源，非常值得！",
      avatar: "zhangxiaoming",
    },
    {
      name: "李小红",
      role: "设计师",
      content: "AI智能助手帮了我很多忙，节省了大量时间，会员费花得值！",
      avatar: "lixiaohong",
    },
    {
      name: "王大伟",
      role: "项目经理",
      content: "优先客服响应速度很快，遇到问题能及时解决，非常满意！",
      avatar: "wangdawei",
    },
  ];

  const memberStats = [
    {
      value: "10万+",
      label: "会员用户",
      bg: "bg-gradient-to-br from-amber-500/20 to-orange-500/20",
      color: "text-amber-600",
      icon: <Users size={24} />,
    },
    {
      value: "98%",
      label: "满意度",
      bg: "bg-gradient-to-br from-emerald-500/20 to-teal-500/20",
      color: "text-emerald-600",
      icon: <Heart size={24} />,
    },
    {
      value: "1000+",
      label: "专属资源",
      bg: "bg-gradient-to-br from-indigo-500/20 to-purple-500/20",
      color: "text-indigo-600",
      icon: <Gift size={24} />,
    },
    {
      value: "24/7",
      label: "客服支持",
      bg: "bg-gradient-to-br from-blue-500/20 to-cyan-500/20",
      color: "text-blue-600",
      icon: <Users size={24} />,
    },
  ];

  // 会员信息
  const [membership, setMembership] = useState<UserMembership | null>(null);
  const [isVip, setIsVip] = useState(false);

  // 支付相关状态
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<VipLevelData | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<string>("balance");
  const [autoRenew, setAutoRenew] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [userBalance, setUserBalance] = useState(0);
  const [userRole, setUserRole] = useState<string>("user");
  const [userRoles, setUserRoles] = useState<string[]>([]);

  // 订单记录状态
  const [orders, setOrders] = useState<VipOrder[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  // 订单记录弹窗
  const [showOrderModal, setShowOrderModal] = useState(false);
  // 订单筛选状态
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");
  const [orderTimeFilter, setOrderTimeFilter] = useState<string>("all");

  // 支付方式 - 使用图标图片
  const paymentMethods: PaymentMethod[] = [
    {
      id: "balance",
      name: "账户余额",
      icon: (
        <img
          src="/icons/zhige.png"
          alt="余额"
          className="h-6 w-6 object-contain"
        />
      ),
      description: "1元 = 10积分",
    },
    {
      id: "wechat",
      name: "微信支付",
      icon: (
        <img
          src="/icons/wechat-pay.png"
          alt="微信支付"
          className="h-6 w-6 object-contain"
        />
      ),
      description: "使用微信支付",
    },
    {
      id: "alipay",
      name: "支付宝",
      icon: (
        <img
          src="/icons/alipay.png"
          alt="支付宝"
          className="h-6 w-6 object-contain"
        />
      ),
      description: "使用支付宝支付",
    },
    {
      id: "unionpay",
      name: "银联支付",
      icon: (
        <img
          src="/icons/yinlian.jpg"
          alt="银联支付"
          className="h-6 w-6 object-contain"
        />
      ),
      description: "使用银联卡支付",
    },
  ];

  // 从user状态中获取角色信息
  useEffect(() => {
    if (user) {
      setUserRole(user.role || "user");
      if (user.role) {
        setUserRoles([user.role]);
      }
    }
  }, [user]);

  // 获取VIP等级、FAQ和会员信息
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [levelsRes, faqsRes, membershipRes, userRes, privilegesRes] =
          await Promise.all([
            fetch("/api/vip/levels", { credentials: "include" }),
            fetch("/api/vip/faqs", { credentials: "include" }),
            fetch("/api/vip/purchase", { credentials: "include" }),
            user
              ? fetch("/api/user/profile", { credentials: "include" })
              : Promise.resolve(null),
            fetch("/api/admin/vip/privileges", { credentials: "include" }),
          ]);

        // 处理VIP等级API
        if (levelsRes.ok) {
          try {
            const levelsData = await levelsRes.json();
            console.log("VIP等级数据:", levelsData);
            if (levelsData.success) {
              setVipLevels(levelsData.levels);
            }
          } catch (error) {
            console.error("解析VIP等级数据失败:", error);
          }
        }

        // 处理FAQ API
        if (faqsRes.ok) {
          try {
            const faqsData = await faqsRes.json();
            if (faqsData.success) {
              setFaqs(faqsData.faqs);
            }
          } catch (error) {
            console.error("解析FAQ数据失败:", error);
          }
        }

        // 处理会员信息API
        if (membershipRes?.ok) {
          try {
            const membershipData = await membershipRes.json();
            console.log("会员信息数据:", membershipData);
            if (membershipData.success) {
              setIsVip(membershipData.isVip);
              setMembership(membershipData.membership);
            }
          } catch (error) {
            console.error("解析会员信息失败:", error);
          }
        }

        // 处理用户信息API
        if (userRes?.ok) {
          try {
            const userData = await userRes.json();
            console.log("用户信息数据:", userData);
            if (userData.success) {
              setUserBalance(userData.user?.points || 0);
              setUserRole(userData.user?.role || "user");
              // 获取用户的所有角色
              if (userData.user?.roles) {
                setUserRoles(userData.user.roles);
              } else if (userData.user?.role) {
                setUserRoles([userData.user.role]);
              }
            }
          } catch (error) {
            console.error("解析用户信息失败:", error);
          }
        }

        // 处理权益字典API
        if (privilegesRes.ok) {
          try {
            const privilegesData = await privilegesRes.json();
            if (privilegesData.privileges) {
              // 从权益字典中提取核心权益作为会员权益展示
              const corePrivileges = privilegesData.privileges
                .filter((p: any) => p.category === "core")
                .slice(0, 4)
                .map((p: any, index: number) => {
                  const colors = [
                    {
                      bg: "bg-gradient-to-br from-amber-500 to-orange-500",
                      color: "text-white",
                      icon: <Download size={24} />,
                    },
                    {
                      bg: "bg-gradient-to-br from-indigo-500 to-purple-500",
                      color: "text-white",
                      icon: <Zap size={24} />,
                    },
                    {
                      bg: "bg-gradient-to-br from-emerald-500 to-teal-500",
                      color: "text-white",
                      icon: <Users size={24} />,
                    },
                    {
                      bg: "bg-gradient-to-br from-blue-500 to-cyan-500",
                      color: "text-white",
                      icon: <Gift size={24} />,
                    },
                  ];
                  const color = colors[index % colors.length];
                  return {
                    title: p.name,
                    desc: p.description || "",
                    bg: color.bg,
                    color: color.color,
                    icon: color.icon,
                  };
                });
              if (corePrivileges.length > 0) {
                setMemberBenefits(corePrivileges);
              }
            }
          } catch (error) {
            console.error("解析权益数据失败:", error);
          }
        }
      } catch (error) {
        console.error("获取数据失败:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user]);

  // 刷新订单记录
  const refreshOrders = async () => {
    if (!user) {
      console.log("[refreshOrders] 用户未登录，跳过加载");
      return;
    }
    try {
      setIsLoadingOrders(true);
      console.log("[refreshOrders] 开始加载订单...");
      const res = await fetch("/api/user/vip-orders", {
        credentials: "include",
      });
      console.log("[refreshOrders] API响应状态:", res.status);
      if (res.ok) {
        const data = await res.json();
        console.log("[refreshOrders] API返回数据:", data);
        if (data.success) {
          console.log("[refreshOrders] 订单数量:", data.orders?.length || 0);
          setOrders(data.orders || []);
        } else {
          console.log("[refreshOrders] API返回失败:", data.error);
        }
      } else {
        console.log("[refreshOrders] API请求失败，状态码:", res.status);
      }
    } catch (error) {
      console.error("[refreshOrders] 获取订单失败:", error);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  // 获取订单记录
  useEffect(() => {
    refreshOrders();
  }, [user]);

  // 当订单记录弹窗打开时，如果orders为空才刷新数据
  useEffect(() => {
    if (showOrderModal && orders.length === 0) {
      // 使用setTimeout让弹窗先渲染，避免闪烁
      const timer = setTimeout(() => {
        refreshOrders();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [showOrderModal]);

  // 根据数据库数据生成特权对比数据
  const generateComparisonFeatures = () => {
    // 获取所有唯一的特权名称
    const allPrivileges = new Set<string>();
    vipLevels.forEach((level) => {
      level.privileges?.forEach((p) => {
        const privilegeName = typeof p === "string" ? p : p.name;
        allPrivileges.add(privilegeName);
      });
    });

    // 为每个特权生成对比数据
    return Array.from(allPrivileges).map((privilegeName) => {
      const feature: any = { name: privilegeName };
      vipLevels.forEach((level) => {
        const privilege = level.privileges?.find(
          (p) => (typeof p === "string" ? p : p.name) === privilegeName,
        );
        if (level.level === 1) {
          if (privilege) {
            feature.basic =
              typeof privilege === "string"
                ? true
                : privilege.value !== undefined && privilege.value !== null
                  ? privilege.value
                  : true;
          } else {
            feature.basic = false;
          }
        }
        if (level.level === 2) {
          if (privilege) {
            feature.pro =
              typeof privilege === "string"
                ? true
                : privilege.value !== undefined && privilege.value !== null
                  ? privilege.value
                  : true;
          } else {
            feature.pro = false;
          }
        }
        if (level.level === 3) {
          if (privilege) {
            feature.enterprise =
              typeof privilege === "string"
                ? true
                : privilege.value !== undefined && privilege.value !== null
                  ? privilege.value
                  : true;
          } else {
            feature.enterprise = false;
          }
        }
      });
      return feature;
    });
  };

  // 打开支付弹窗
  const handleSubscribe = (level: VipLevelData) => {
    requireAuth(() => {
      // 超级管理员和管理员默认是最高等级永久会员，不需要开通
      const isAdmin =
        userRoles.includes("super_admin") || userRoles.includes("admin");
      if (isAdmin) {
        toast.error("管理员默认已是最高等级永久会员，无需开通");
        return;
      }

      setSelectedPlan(level);
      setSelectedPaymentMethod("balance");
      setAutoRenew(false);
      setShowPaymentModal(true);
    }, "请先登录后订阅会员");
  };

  // 当前订单ID（用于取消支付）
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);
  // 支付处理中状态
  const [isPaying, setIsPaying] = useState(false);
  // 支付倒计时
  const [payCountdown, setPayCountdown] = useState(10);
  // 支付定时器
  const payTimerRef = useRef<NodeJS.Timeout | null>(null);
  // 支付超时定时器
  const payTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  // 是否已取消支付（用于在setTimeout中检查）
  const isCancelledRef = useRef(false);
  // 取消支付确认弹窗
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  // 续费会员确认弹窗
  const [showRenewConfirm, setShowRenewConfirm] = useState(false);
  // 自动续费确认弹窗
  const [showAutoRenewConfirm, setShowAutoRenewConfirm] = useState(false);

  // 创建待支付订单并进入支付流程
  const handleCreateOrderAndPay = async () => {
    if (!selectedPlan) return;

    setIsProcessing(true);

    try {
      // 判断是购买、续费还是升级
      let action = "purchase";
      if (isVip && membership) {
        if (selectedPlan.level > membership.level) {
          action = "upgrade";
        } else {
          action = "renew";
        }
      }

      console.log(
        "创建订单，action:",
        action,
        "levelId:",
        selectedPlan.id,
        "paymentType:",
        selectedPaymentMethod,
      );

      const response = await fetch("/api/vip/purchase", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          action,
          levelId: selectedPlan.id,
          paymentType: selectedPaymentMethod,
          autoRenew,
          createOrderOnly: true, // 只创建订单，不支付
        }),
      });

      const data = await response.json();
      console.log("创建订单响应:", data);

      if (data.success) {
        const orderId = data.orderId;
        setCurrentOrderId(orderId);
        // 刷新订单列表，让新创建的订单立即显示
        await refreshOrders();
        // 订单创建成功，进入支付流程
        await startPayProcess(orderId);
      } else {
        toast.error(data.error || "创建订单失败");
        setIsProcessing(false);
      }
    } catch (error) {
      console.error("创建订单失败:", error);
      toast.error("创建订单失败，请重试");
      setIsProcessing(false);
    }
  };

  // 开始支付流程（10秒倒计时）
  const startPayProcess = async (orderId: string) => {
    setIsPaying(true);
    setPayCountdown(10);
    setIsProcessing(false);
    isCancelledRef.current = false;

    let count = 10;
    // 启动倒计时
    payTimerRef.current = setInterval(() => {
      count--;
      if (count <= 0) {
        // 倒计时结束，清除定时器
        if (payTimerRef.current) {
          clearInterval(payTimerRef.current);
          payTimerRef.current = null;
        }
        setPayCountdown(0);
      } else {
        setPayCountdown(count);
      }
    }, 1000);

    // 模拟10秒支付过程
    payTimeoutRef.current = setTimeout(async () => {
      // 如果已经被取消，则不执行支付
      if (isCancelledRef.current) {
        console.log("支付已取消，不执行支付操作");
        return;
      }

      try {
        console.log("开始执行支付，orderId:", orderId);
        const response = await fetch(`/api/vip/orders/${orderId}/pay`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            paymentType: selectedPaymentMethod,
          }),
        });

        const data = await response.json();
        console.log("支付响应:", data);
        console.log("支付响应状态:", response.status);

        // 再次检查是否已取消
        if (isCancelledRef.current) {
          console.log("支付已取消，忽略支付结果");
          return;
        }

        if (data.success) {
          toast.success("支付成功！");
          setShowPaymentModal(false);
          setCurrentOrderId(null);
          setIsPaying(false);
          // 刷新会员信息
          const membershipRes = await fetch("/api/vip/purchase", {
            credentials: "include",
          });
          if (membershipRes.ok) {
            const membershipData = await membershipRes.json();
            if (membershipData.success) {
              setIsVip(membershipData.isVip);
              setMembership(membershipData.membership);
            }
          }
          // 刷新用户余额和角色
          const userRes = await fetch("/api/user/profile", {
            credentials: "include",
          });
          if (userRes.ok) {
            const userData = await userRes.json();
            if (userData.success) {
              setUserBalance(userData.user?.points || 0);
              // 刷新用户角色
              setUserRole(userData.user?.role || "user");
              if (userData.user?.roles) {
                setUserRoles(userData.user.roles);
              } else if (userData.user?.role) {
                setUserRoles([userData.user.role]);
              }
            }
          }
          // 刷新订单列表
          await refreshOrders();
          // 刷新全局用户信息（更新角色）
          await refreshUser();
        } else {
          console.error(
            "支付失败，错误信息:",
            data.error,
            "详情:",
            data.details,
          );
          toast.error(data.error || "支付失败");
          setIsPaying(false);
        }
      } catch (error) {
        console.error("支付失败:", error);
        toast.error("支付失败，请重试");
        setIsPaying(false);
      } finally {
        if (payTimerRef.current) {
          clearInterval(payTimerRef.current);
          payTimerRef.current = null;
        }
        if (payTimeoutRef.current) {
          clearTimeout(payTimeoutRef.current);
          payTimeoutRef.current = null;
        }
      }
    }, 10000); // 10秒延时
  };

  // 点击取消支付按钮 - 显示二次确认
  const handleCancelPayClick = () => {
    setShowCancelConfirm(true);
  };

  // 继续支付
  const handleContinuePay = () => {
    setShowCancelConfirm(false);
  };

  // 确认取消支付
  const handleConfirmCancelPay = async () => {
    // 设置取消标志
    isCancelledRef.current = true;

    // 清除定时器
    if (payTimerRef.current) {
      clearInterval(payTimerRef.current);
      payTimerRef.current = null;
    }
    if (payTimeoutRef.current) {
      clearTimeout(payTimeoutRef.current);
      payTimeoutRef.current = null;
    }

    setIsPaying(false);
    setShowCancelConfirm(false);
    setShowPaymentModal(false);
    setIsProcessing(false);

    // 只是关闭支付弹窗，不取消订单，保持pending状态让用户可以继续支付
    toast.success("已取消支付，您可以在订单记录中继续完成支付", {
      style: {
        color: "#dc2626",
        border: "1px solid #fecaca",
        background: "#fef2f2",
      },
    });

    // 刷新订单列表，显示pending状态的订单
    await refreshOrders();
  };

  // 切换自动续费
  const handleToggleAutoRenew = async () => {
    try {
      const response = await fetch("/api/vip/purchase", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          action: "toggle-auto-renew",
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(data.message);
        setMembership((prev) =>
          prev ? { ...prev, autoRenew: data.autoRenew } : null,
        );
      } else {
        toast.error(data.error || "操作失败");
      }
    } catch (error) {
      console.error("切换自动续费失败:", error);
      toast.error("操作失败");
    }
  };

  // 取消支付
  const handleCancelOrder = async (orderId: string) => {
    try {
      const response = await fetch(`/api/vip/orders/${orderId}/cancel`, {
        method: "POST",
        credentials: "include",
      });

      const data = await response.json();

      if (data.success) {
        toast.success("订单已取消", {
          style: {
            color: "#dc2626",
            border: "1px solid #fecaca",
            background: "#fef2f2",
          },
        });
        // 刷新订单列表
        await refreshOrders();
      } else {
        toast.error(data.error || "取消失败");
      }
    } catch (error) {
      console.error("取消订单失败:", error);
      toast.error("取消失败，请重试");
    }
  };

  // 继续支付订单
  const handleContinueOrderPay = async (order: VipOrder) => {
    console.log("继续支付订单:", order);
    // 找到对应的会员等级
    const level = vipLevels.find((l) => l.name === order.levelName);
    console.log("找到的等级:", level);
    if (level) {
      setSelectedPlan(level);
      setSelectedPaymentMethod(order.paymentMethod || "balance");
      setAutoRenew(false);
      setCurrentOrderId(order.id);
      setShowPaymentModal(true);
      console.log("支付弹窗应该显示，订单ID:", order.id);
      // 启动支付流程
      setTimeout(() => {
        startPayProcess(order.id);
      }, 100);
    } else {
      toast.error("无法找到对应的会员等级");
    }
  };

  // 获取状态显示文本和样式
  const getStatusDisplay = (status: string) => {
    switch (status) {
      case "pending":
        return { text: "待支付", className: "text-amber-600 bg-amber-50" };
      case "paid":
        return { text: "已支付", className: "text-emerald-600 bg-emerald-50" };
      case "cancelled":
        return { text: "已取消", className: "text-red-600 bg-red-50" };
      case "failed":
        return { text: "支付失败", className: "text-red-600 bg-red-50" };
      default:
        return { text: status, className: "text-slate-600 bg-slate-50" };
    }
  };

  // 获取支付方式显示文本
  const getPaymentMethodText = (method: string) => {
    switch (method) {
      case "balance":
        return "账户余额";
      case "wechat":
        return "微信支付";
      case "alipay":
        return "支付宝";
      case "unionpay":
        return "银联支付";
      default:
        return method;
    }
  };

  // 筛选订单
  const filteredOrders = orders.filter((order) => {
    // 模糊搜索
    const searchMatch =
      orderSearch === "" ||
      order.levelName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      order.id.toLowerCase().includes(orderSearch.toLowerCase());

    // 状态筛选
    const statusMatch =
      orderStatusFilter === "all" || order.status === orderStatusFilter;

    // 时间筛选（只保存近一年）
    const orderDate = new Date(order.createdAt);
    const now = new Date();
    const oneYearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);

    // 首先检查是否在一年内
    const withinOneYear = orderDate >= oneYearAgo;

    let timeMatch = true;
    if (orderTimeFilter === "7days") {
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      timeMatch = orderDate >= sevenDaysAgo;
    } else if (orderTimeFilter === "30days") {
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      timeMatch = orderDate >= thirtyDaysAgo;
    } else if (orderTimeFilter === "90days") {
      const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      timeMatch = orderDate >= ninetyDaysAgo;
    } else if (orderTimeFilter === "1year") {
      timeMatch = withinOneYear;
    }

    return searchMatch && statusMatch && timeMatch && withinOneYear;
  });

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans">
      <Navbar variant="white" />

      <main className="flex-1 pt-[72px]">
        <div className="relative overflow-hidden bg-gradient-to-r from-amber-50 via-white to-indigo-50 py-16">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -left-20 top-0 h-60 w-60 rounded-full bg-amber-400/20 blur-[80px]" />
            <div className="absolute right-0 top-0 h-60 w-60 rounded-full bg-indigo-400/20 blur-[80px]" />
          </div>

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-white/80 px-4 py-2 shadow-sm backdrop-blur-sm">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500">
                  <Crown className="h-4 w-4 text-white" />
                </div>
                <span className="text-base font-bold text-amber-600">
                  会员中心
                </span>
              </div>
              <h1 className="mb-4 text-4xl font-black text-slate-800 sm:text-5xl">
                开启
                <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
                  VIP
                </span>
                专属特权
              </h1>
              <p className="mx-auto mb-8 max-w-2xl whitespace-nowrap text-lg text-slate-600">
                成为会员，享受无限下载、AI智能助手、优先客服等专属特权，让学习和工作更加高效。
              </p>

              {/* 根据会员状态显示不同的按钮和提示 */}
              <div className="flex flex-col items-center gap-4">
                {/* 管理员取消会员的提示 */}
                {membership?.status === "cancelled" && (
                  <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-6 py-4 text-center">
                    <p className="text-base font-bold text-red-600">
                      您的会员已被系统取消
                    </p>
                    <p className="text-sm text-red-500">
                      请重新开通会员以恢复VIP特权
                    </p>
                  </div>
                )}

                {/* 会员过期提示 */}
                {membership?.status === "expired" && (
                  <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-6 py-4 text-center">
                    <p className="text-base font-bold text-amber-600">
                      您的会员已过期
                    </p>
                    <p className="text-sm text-amber-500">
                      续费会员以恢复VIP特权
                    </p>
                  </div>
                )}

                {/* 管理员特殊身份提示 - 优先显示 */}
                {!isLoading &&
                  (userRoles.includes("super_admin") ||
                    userRoles.includes("admin") ||
                    userRole === "super_admin" ||
                    userRole === "admin") && (
                    <div className="mb-6 rounded-2xl border-2 border-indigo-300 bg-gradient-to-r from-indigo-50 to-blue-50 px-8 py-6 text-center shadow-md shadow-indigo-100">
                      <p className="mb-2 text-lg font-black text-indigo-700">
                        {userRoles.includes("super_admin") ||
                        userRole === "super_admin"
                          ? "超级管理员"
                          : "管理员"}{" "}
                        特权
                      </p>
                      <p className="text-base font-medium text-indigo-600">
                        系统已为您默认配置所有会员权益，无需开通会员
                      </p>
                    </div>
                  )}

                {/* 当前会员信息提示 - 非管理员显示 */}
                {!isLoading &&
                  !(
                    userRoles.includes("super_admin") ||
                    userRoles.includes("admin") ||
                    userRole === "super_admin" ||
                    userRole === "admin"
                  ) &&
                  isVip &&
                  membership?.status === "active" && (
                    <>
                      {/* 会员快到期提醒 */}
                      {membership.daysRemaining <= 5 &&
                        membership.daysRemaining > 0 && (
                          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-6 py-4 text-center">
                            <p className="text-base font-bold text-amber-600">
                              您的会员将在 {membership.daysRemaining} 天后到期
                            </p>
                            <p className="text-sm text-amber-500">
                              为了您的会员权益，请及时续费会员
                            </p>
                          </div>
                        )}

                      {/* 会员信息 */}
                      <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-6 py-4 text-center">
                        <p className="text-base font-bold text-emerald-600">
                          您当前是 {membership.levelName}
                        </p>
                        <p className="text-sm text-emerald-500">
                          有效期至{" "}
                          {new Date(membership.endDate).toLocaleDateString()}
                          ，剩余 {membership.daysRemaining} 天
                        </p>
                      </div>
                    </>
                  )}

                {/* 按钮区域 */}
                {/* DEBUG: orders数量: {orders.length}, membership: {membership ? '有' : '无'} */}
                <div className="flex flex-wrap justify-center gap-4">
                  {/* 新用户（无会员记录）- 显示立即开通 + 订单记录（有订单时） */}
                  {!isLoading &&
                    !membership &&
                    !(
                      userRoles.includes("super_admin") ||
                      userRoles.includes("admin") ||
                      userRole === "super_admin" ||
                      userRole === "admin"
                    ) && (
                      <>
                        <button
                          onClick={() =>
                            document
                              .getElementById("plans")
                              ?.scrollIntoView({ behavior: "smooth" })
                          }
                          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-8 py-4 text-base font-bold text-white shadow-lg shadow-amber-500/25 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/30"
                        >
                          <Rocket size={20} /> 立即开通会员
                        </button>
                        {orders.length > 0 && (
                          <button
                            onClick={() => setShowOrderModal(true)}
                            className="flex items-center gap-2 rounded-xl border-2 border-blue-200 bg-blue-50 px-6 py-4 text-base font-bold text-blue-600 transition-all hover:-translate-y-1 hover:border-blue-300 hover:bg-blue-100"
                          >
                            <svg
                              className="h-5 w-5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                              />
                            </svg>
                            订单记录
                          </button>
                        )}
                      </>
                    )}

                  {/* 加载中状态 */}
                  {isLoading && (
                    <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-8 py-4 text-base font-bold text-slate-600">
                      <Loader size={20} className="animate-spin" />
                      加载中...
                    </div>
                  )}

                  {/* 已取消会员 - 显示立即开通 + 订单记录（有订单时） */}
                  {membership?.status === "cancelled" &&
                    !(
                      userRoles.includes("super_admin") ||
                      userRoles.includes("admin") ||
                      userRole === "super_admin" ||
                      userRole === "admin"
                    ) && (
                      <>
                        <button
                          onClick={() =>
                            document
                              .getElementById("plans")
                              ?.scrollIntoView({ behavior: "smooth" })
                          }
                          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-8 py-4 text-base font-bold text-white shadow-lg shadow-amber-500/25 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/30"
                        >
                          <Rocket size={20} /> 立即开通会员
                        </button>
                        {orders.length > 0 && (
                          <button
                            onClick={() => setShowOrderModal(true)}
                            className="flex items-center gap-2 rounded-xl border-2 border-blue-200 bg-blue-50 px-6 py-4 text-base font-bold text-blue-600 transition-all hover:-translate-y-1 hover:border-blue-300 hover:bg-blue-100"
                          >
                            <svg
                              className="h-5 w-5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                              />
                            </svg>
                            订单记录
                          </button>
                        )}
                      </>
                    )}

                  {/* 当前是活跃会员 - 显示续费 + 自动续费 + 订单记录（有订单时） */}
                  {!(
                    userRoles.includes("super_admin") ||
                    userRoles.includes("admin") ||
                    userRole === "super_admin" ||
                    userRole === "admin"
                  ) &&
                    isVip &&
                    membership?.status === "active" && (
                      <>
                        <button
                          onClick={() => setShowRenewConfirm(true)}
                          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-8 py-4 text-base font-bold text-white shadow-lg shadow-amber-500/25 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/30"
                        >
                          <Rocket size={20} /> 续费会员
                        </button>
                        <button
                          onClick={() => setShowAutoRenewConfirm(true)}
                          className={`flex items-center gap-2 rounded-xl border-2 px-6 py-4 text-base font-bold transition-all hover:-translate-y-1 ${
                            membership.autoRenew
                              ? "border-emerald-500 bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                              : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50"
                          }`}
                        >
                          {membership.autoRenew ? (
                            <>
                              <CheckCircle2 size={20} /> 自动续费已开启
                            </>
                          ) : (
                            <>
                              <Clock size={20} /> 开启自动续费
                            </>
                          )}
                        </button>
                        {orders.length > 0 && (
                          <button
                            onClick={() => setShowOrderModal(true)}
                            className="flex items-center gap-2 rounded-xl border-2 border-blue-200 bg-blue-50 px-6 py-4 text-base font-bold text-blue-600 transition-all hover:-translate-y-1 hover:border-blue-300 hover:bg-blue-100"
                          >
                            <svg
                              className="h-5 w-5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                              />
                            </svg>
                            订单记录
                          </button>
                        )}
                      </>
                    )}

                  {/* 会员已过期 - 显示立即开通 + 订单记录（有订单时） */}
                  {membership?.status === "expired" &&
                    !(
                      userRoles.includes("super_admin") ||
                      userRoles.includes("admin") ||
                      userRole === "super_admin" ||
                      userRole === "admin"
                    ) && (
                      <>
                        <button
                          onClick={() =>
                            document
                              .getElementById("plans")
                              ?.scrollIntoView({ behavior: "smooth" })
                          }
                          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-8 py-4 text-base font-bold text-white shadow-lg shadow-amber-500/25 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/30"
                        >
                          <Rocket size={20} /> 立即开通会员
                        </button>
                        {orders.length > 0 && (
                          <button
                            onClick={() => setShowOrderModal(true)}
                            className="flex items-center gap-2 rounded-xl border-2 border-blue-200 bg-blue-50 px-6 py-4 text-base font-bold text-blue-600 transition-all hover:-translate-y-1 hover:border-blue-300 hover:bg-blue-100"
                          >
                            <svg
                              className="h-5 w-5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                              />
                            </svg>
                            订单记录
                          </button>
                        )}
                      </>
                    )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          id="benefits"
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
        >
          <div className="mb-10 text-center">
            <h2 className="mb-3 text-2xl font-black text-slate-800">
              会员专属权益
            </h2>
            <p className="mx-auto max-w-xl text-base text-slate-500">
              成为会员，解锁更多高级功能，让您的学习和工作更加高效
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {memberBenefits.map((benefit, index) => (
              <div
                key={index}
                className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:border-amber-200 hover:shadow-lg hover:shadow-amber-500/10"
              >
                <div
                  className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${benefit.bg} ${benefit.color}`}
                >
                  {benefit.icon}
                </div>
                <h3 className="mb-1 text-base font-bold text-slate-800">
                  {benefit.title}
                </h3>
                <p className="text-sm text-slate-500">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div
          id="plans"
          className="bg-gradient-to-b from-white to-slate-50 py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <h2 className="mb-3 text-2xl font-black text-slate-800">
                选择适合您的会员
              </h2>
              <p className="mx-auto max-w-xl text-base text-slate-500">
                三种会员等级，满足不同用户的需求
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {isLoading ? (
                // 加载状态
                <>
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="rounded-2xl border-2 border-slate-100 bg-white p-6"
                    >
                      <div className="animate-pulse space-y-4">
                        <div className="h-14 w-14 rounded-2xl bg-slate-200"></div>
                        <div className="h-6 w-32 rounded bg-slate-200"></div>
                        <div className="h-4 w-full rounded bg-slate-200"></div>
                        <div className="h-10 w-24 rounded bg-slate-200"></div>
                        <div className="space-y-2">
                          {[1, 2, 3, 4, 5].map((j) => (
                            <div
                              key={j}
                              className="h-4 w-full rounded bg-slate-200"
                            ></div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              ) : vipLevels.length > 0 ? (
                // 从数据库获取的数据
                vipLevels.map((level) => (
                  <div
                    key={level.id}
                    className={`relative overflow-hidden rounded-2xl border-2 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                      level.level === 1
                        ? "border-amber-500 shadow-lg shadow-amber-500/15"
                        : level.level === 2
                          ? "border-indigo-500 shadow-lg shadow-indigo-500/15"
                          : level.level === 3
                            ? "border-emerald-500 shadow-lg shadow-emerald-500/15"
                            : "border-slate-100 hover:border-amber-200"
                    }`}
                  >
                    {level.level === 2 && (
                      <div className="absolute left-0 right-0 top-0 z-10 flex justify-center">
                        <div className="rounded-b-2xl bg-gradient-to-r from-indigo-500 to-purple-500 px-6 py-2 text-sm font-bold text-white shadow-lg">
                          最受欢迎
                        </div>
                      </div>
                    )}
                    {level.level === 1 && (
                      <div className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1 text-xs font-bold text-white">
                        特惠
                      </div>
                    )}
                    {level.level === 3 && (
                      <div className="absolute left-0 right-0 top-0 z-10 flex justify-center">
                        <div className="rounded-b-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-2 text-sm font-bold text-white shadow-lg">
                          至尊
                        </div>
                      </div>
                    )}

                    <div
                      className={`p-6 ${level.level === 2 || level.level === 3 ? "pt-14" : "pt-6"}`}
                    >
                      <div
                        className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${
                          level.level === 1
                            ? "from-amber-500 to-orange-500"
                            : level.level === 2
                              ? "from-indigo-500 to-purple-500"
                              : "from-emerald-500 to-teal-500"
                        } text-white shadow-lg`}
                      >
                        {level.level === 1 ? (
                          <Star size={24} />
                        ) : level.level === 2 ? (
                          <Crown size={24} />
                        ) : (
                          <Shield size={24} />
                        )}
                      </div>
                      <h3 className="mb-2 text-xl font-black text-slate-800">
                        {level.name}
                      </h3>
                      <p className="mb-5 text-sm text-slate-500">
                        {level.level === 1
                          ? "适合个人用户的基础会员"
                          : level.level === 2
                            ? "适合专业人士的高级会员"
                            : "适合企业团队的顶级会员"}
                      </p>

                      <div className="mb-5">
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl font-black text-slate-800">
                            ¥{level.price}
                          </span>
                          <span className="text-base font-bold text-slate-500">
                            /{level.duration}天
                          </span>
                        </div>
                        <div className="mt-1 text-sm text-slate-400 line-through">
                          原价 ¥
                          {Math.round(level.price / (level.discount || 0.5))}/
                          {level.duration}天
                        </div>
                      </div>

                      <ul className="mb-6 space-y-3">
                        {level.privileges?.length ? (
                          level.privileges.length <= 4 ? (
                            // 权益数量小于等于4个，全部显示
                            level.privileges.map((privilege, index) => (
                              <li
                                key={index}
                                className="flex items-start gap-3"
                              >
                                <CheckCircle2
                                  size={18}
                                  className="mt-0.5 flex-shrink-0 text-emerald-500"
                                />
                                <span className="text-sm text-slate-600">
                                  {typeof privilege === "string" ? (
                                    privilege
                                  ) : (
                                    <>
                                      {privilege.name}
                                      {privilege.value !== undefined &&
                                        privilege.value !== null &&
                                        Number(privilege.value) !== 0 && (
                                          <span className="ml-2 inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                            {privilege.value === -1
                                              ? "无限"
                                              : privilege.value}
                                          </span>
                                        )}
                                    </>
                                  )}
                                </span>
                              </li>
                            ))
                          ) : (
                            // 权益数量超过4个，显示前4个，其余显示为"更多权益"
                            <>
                              {level.privileges
                                .slice(0, 4)
                                .map((privilege, index) => (
                                  <li
                                    key={index}
                                    className="flex items-start gap-3"
                                  >
                                    <CheckCircle2
                                      size={18}
                                      className="mt-0.5 flex-shrink-0 text-emerald-500"
                                    />
                                    <span className="text-sm text-slate-600">
                                      {typeof privilege === "string" ? (
                                        privilege
                                      ) : (
                                        <>
                                          {privilege.name}
                                          {privilege.value !== undefined &&
                                            privilege.value !== null &&
                                            Number(privilege.value) !== 0 && (
                                              <span className="ml-2 inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                                {privilege.value === -1
                                                  ? "无限"
                                                  : privilege.value}
                                              </span>
                                            )}
                                        </>
                                      )}
                                    </span>
                                  </li>
                                ))}
                              <li className="flex items-center gap-3">
                                <CheckCircle2
                                  size={18}
                                  className="mt-0.5 flex-shrink-0 text-emerald-500"
                                />
                                <span className="text-sm text-slate-600">
                                  +{level.privileges.length - 4} 更多权益
                                </span>
                              </li>
                            </>
                          )
                        ) : (
                          <li className="flex items-start gap-3">
                            <span className="text-sm text-slate-400">
                              暂无权益
                            </span>
                          </li>
                        )}
                      </ul>

                      {/* 超级管理员和管理员不显示开通按钮 */}
                      {!userRoles.includes("super_admin") &&
                      !userRoles.includes("admin") ? (
                        <button
                          onClick={() => handleSubscribe(level)}
                          className={`flex w-full items-center justify-center gap-2 rounded-md py-3.5 text-base font-bold transition-all ${
                            level.level === 2
                              ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30"
                              : "border-2 border-amber-300 bg-white text-amber-600 hover:bg-amber-50"
                          }`}
                        >
                          {(() => {
                            // 没有会员记录或者是已取消/过期状态 - 显示立即开通
                            if (
                              !membership ||
                              membership.status === "cancelled" ||
                              membership.status === "expired"
                            ) {
                              return "立即开通";
                            }
                            // 当前是活跃会员
                            if (isVip && membership.status === "active") {
                              if (level.level > membership.level) {
                                return "升级会员";
                              } else if (level.level === membership.level) {
                                return "续费会员";
                              }
                            }
                            return "立即开通";
                          })()}
                          <ArrowRight size={18} />
                        </button>
                      ) : (
                        <div className="flex w-full items-center justify-center rounded-md bg-slate-100 py-3.5 text-base font-bold text-slate-600">
                          管理员默认享有
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                // 加载中状态
                <>
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="rounded-2xl border-2 border-slate-100 bg-white p-6"
                    >
                      <div className="animate-pulse space-y-4">
                        <div className="h-14 w-14 rounded-2xl bg-slate-200"></div>
                        <div className="h-6 w-32 rounded bg-slate-200"></div>
                        <div className="h-4 w-full rounded bg-slate-200"></div>
                        <div className="h-10 w-24 rounded bg-slate-200"></div>
                        <div className="space-y-2">
                          {[1, 2, 3, 4, 5].map((j) => (
                            <div
                              key={j}
                              className="h-4 w-full rounded bg-slate-200"
                            ></div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="mb-3 text-2xl font-black text-slate-800">
              特权详细对比
            </h2>
            <p className="mx-auto max-w-xl text-base text-slate-500">
              清晰了解各等级会员的权益差异
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="px-6 py-4 text-left text-sm font-bold text-slate-700">
                    特权内容
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-slate-700">
                    <div className="flex flex-col items-center">
                      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                        <Star size={18} />
                      </div>
                      <span>
                        {vipLevels.find((l) => l.level === 1)?.name ||
                          "基础会员"}
                      </span>
                    </div>
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-indigo-600">
                    <div className="flex flex-col items-center">
                      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white">
                        <Crown size={18} />
                      </div>
                      <span>
                        {vipLevels.find((l) => l.level === 2)?.name ||
                          "专业会员"}
                      </span>
                    </div>
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-slate-700">
                    <div className="flex flex-col items-center">
                      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
                        <Shield size={18} />
                      </div>
                      <span>
                        {vipLevels.find((l) => l.level === 3)?.name ||
                          "企业会员"}
                      </span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  // 加载状态
                  <>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <tr key={i} className="border-b border-slate-50">
                        <td className="px-6 py-4">
                          <div className="h-4 w-32 animate-pulse rounded bg-slate-200"></div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="mx-auto h-4 w-4 animate-pulse rounded bg-slate-200"></div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="mx-auto h-4 w-4 animate-pulse rounded bg-slate-200"></div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="mx-auto h-4 w-4 animate-pulse rounded bg-slate-200"></div>
                        </td>
                      </tr>
                    ))}
                  </>
                ) : (
                  generateComparisonFeatures().map((feature, index) => (
                    <tr
                      key={index}
                      className="border-b border-slate-50 hover:bg-slate-50/50"
                    >
                      <td className="px-6 py-4 text-sm font-medium text-slate-700">
                        {feature.name}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {typeof feature.basic === "boolean" ? (
                          feature.basic ? (
                            <CheckCircle2
                              size={20}
                              className="mx-auto text-emerald-500"
                            />
                          ) : (
                            <Lock
                              size={18}
                              className="mx-auto text-slate-300"
                            />
                          )
                        ) : Number(feature.basic) === 0 ? (
                          <CheckCircle2
                            size={20}
                            className="mx-auto text-emerald-500"
                          />
                        ) : Number(feature.basic) === -1 ? (
                          <span className="text-sm text-slate-600">无限</span>
                        ) : (
                          <span className="text-sm text-slate-600">
                            {feature.basic}
                          </span>
                        )}
                      </td>
                      <td className="bg-indigo-50/30 px-6 py-4 text-center">
                        {typeof feature.pro === "boolean" ? (
                          feature.pro ? (
                            <CheckCircle2
                              size={20}
                              className="mx-auto text-indigo-500"
                            />
                          ) : (
                            <Lock
                              size={18}
                              className="mx-auto text-slate-300"
                            />
                          )
                        ) : Number(feature.pro) === 0 ? (
                          <CheckCircle2
                            size={20}
                            className="mx-auto text-indigo-500"
                          />
                        ) : Number(feature.pro) === -1 ? (
                          <span className="text-sm font-bold text-indigo-600">
                            无限
                          </span>
                        ) : (
                          <span className="text-sm font-bold text-indigo-600">
                            {feature.pro}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {typeof feature.enterprise === "boolean" ? (
                          feature.enterprise ? (
                            <CheckCircle2
                              size={20}
                              className="mx-auto text-emerald-500"
                            />
                          ) : (
                            <Lock
                              size={18}
                              className="mx-auto text-slate-300"
                            />
                          )
                        ) : Number(feature.enterprise) === 0 ? (
                          <CheckCircle2
                            size={20}
                            className="mx-auto text-emerald-500"
                          />
                        ) : Number(feature.enterprise) === -1 ? (
                          <span className="text-sm text-slate-600">无限</span>
                        ) : (
                          <span className="text-sm text-slate-600">
                            {feature.enterprise}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-slate-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <h2 className="mb-3 text-2xl font-black text-slate-800">
                会员数据
              </h2>
              <p className="mx-auto max-w-xl text-base text-slate-500">
                已有上万用户加入我们的会员大家庭
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {memberStats.map((stat, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm"
                >
                  <div
                    className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
                  >
                    {stat.icon}
                  </div>
                  <h3 className="mb-1 text-2xl font-black text-slate-800">
                    {stat.value}
                  </h3>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="mb-3 text-2xl font-black text-slate-800">
              会员评价
            </h2>
            <p className="mx-auto max-w-xl text-base text-slate-500">
              听听会员们的真实体验
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {vipTestimonials.map((testimonial, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all hover:shadow-lg"
              >
                <div className="mb-4 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={14}
                      className="fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="mb-5 text-sm leading-relaxed text-slate-600">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center gap-3">
                  <img
                    src={`https://api.dicebear.com/9.x/avataaars/svg?seed=${testimonial.avatar}`}
                    alt={testimonial.name}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">
                      {testimonial.name}
                    </h4>
                    <p className="text-xs text-slate-400">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-50 py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="mb-10 text-center">
              <h2 className="mb-3 text-2xl font-black text-slate-800">
                常见问题
              </h2>
              <p className="mx-auto max-w-xl text-base text-slate-500">
                关于会员服务的常见问题解答
              </p>
            </div>
            <div className="space-y-3">
              {isLoading ? (
                // 加载状态
                <>
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="animate-pulse space-y-3">
                        <div className="h-5 w-3/4 rounded bg-slate-200"></div>
                      </div>
                    </div>
                  ))}
                </>
              ) : faqs.length > 0 ? (
                // 从数据库获取的数据
                faqs.map((faq, index) => (
                  <div
                    key={faq.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                  >
                    <button
                      onClick={() =>
                        setOpenFaq(openFaq === index ? null : index)
                      }
                      className="flex w-full items-center justify-between p-4 text-left"
                    >
                      <span className="text-base font-bold text-slate-800">
                        {faq.q}
                      </span>
                      {openFaq === index ? (
                        <ChevronUp size={18} className="text-slate-400" />
                      ) : (
                        <ChevronDown size={18} className="text-slate-400" />
                      )}
                    </button>
                    {openFaq === index && (
                      <div className="border-t border-slate-100 p-4">
                        <p className="text-sm text-slate-600">{faq.a}</p>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                // 加载中状态
                <div className="text-center">
                  <p className="text-slate-500">加载中...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* 支付弹窗 - 防截断三段式结构 */}
      {showPaymentModal && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="flex max-h-[80vh] w-full max-w-sm flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            {/* 头部 - shrink-0 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3">
              <h3 className="text-base font-bold text-slate-800">
                {isPaying
                  ? "支付状态"
                  : isVip && membership
                    ? selectedPlan.level > membership.level
                      ? "升级会员"
                      : "续费会员"
                    : "开通会员"}
              </h3>
              <button
                onClick={async () => {
                  // 设置取消标志
                  isCancelledRef.current = true;
                  // 清除定时器
                  if (payTimerRef.current) {
                    clearInterval(payTimerRef.current);
                    payTimerRef.current = null;
                  }
                  if (payTimeoutRef.current) {
                    clearTimeout(payTimeoutRef.current);
                    payTimeoutRef.current = null;
                  }
                  setShowPaymentModal(false);
                  setIsPaying(false);
                  setCurrentOrderId(null);
                  // 刷新订单列表
                  try {
                    const res = await fetch("/api/user/vip-orders", {
                      credentials: "include",
                    });
                    if (res.ok) {
                      const data = await res.json();
                      if (data.success) {
                        setOrders(data.orders || []);
                      }
                    }
                  } catch (error) {
                    console.error("获取订单失败:", error);
                  }
                }}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* 内容区 - flex-1 overflow-y-auto */}
            <div className="custom-scrollbar flex-1 overflow-y-auto px-4 py-3">
              {isPaying ? (
                // 支付处理中状态
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
                  </div>
                  <h4 className="mb-2 text-lg font-bold text-slate-800">
                    支付处理中
                  </h4>
                  <p className="mb-4 text-center text-sm text-slate-500">
                    请不要关闭此页面，系统正在处理您的支付请求...
                  </p>
                  <div className="text-2xl font-black text-amber-600">
                    {payCountdown}秒
                  </div>
                </div>
              ) : (
                <>
                  {/* 订单信息 */}
                  <div className="mb-4 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 p-3">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-xs text-slate-500">会员等级</span>
                      <span className="text-sm font-bold text-slate-800">
                        {selectedPlan.name}
                      </span>
                    </div>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-xs text-slate-500">有效期</span>
                      <span className="text-sm font-bold text-slate-800">
                        {selectedPlan.duration}天
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-amber-200/50 pt-1.5">
                      <span className="text-xs text-slate-500">支付金额</span>
                      <span className="text-lg font-black text-amber-600">
                        ¥{selectedPlan.price}
                      </span>
                    </div>
                  </div>

                  {/* 支付方式 */}
                  <div className="mb-3">
                    <h4 className="mb-2 text-xs font-bold text-slate-600">
                      选择支付方式
                    </h4>
                    <div className="space-y-1.5">
                      {paymentMethods.map((method) => (
                        <button
                          key={method.id}
                          onClick={() => setSelectedPaymentMethod(method.id)}
                          className={`flex w-full items-center gap-2 rounded-lg border p-2 transition-all ${
                            selectedPaymentMethod === method.id
                              ? "border-amber-500 bg-amber-50"
                              : "border-slate-200 hover:border-amber-300"
                          }`}
                        >
                          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-md bg-white">
                            {method.icon}
                          </div>
                          <div className="flex-1 text-left">
                            <div className="text-sm font-bold text-slate-800">
                              {method.name}
                            </div>
                            <div className="text-xs text-slate-500">
                              {method.description}
                            </div>
                          </div>
                          {method.id === "balance" && (
                            <div className="text-xs text-slate-500">
                              <span
                                className={
                                  selectedPaymentMethod === "balance" &&
                                  userBalance < selectedPlan.price * 10
                                    ? "text-red-500"
                                    : "text-emerald-600"
                                }
                              >
                                {userBalance}
                              </span>
                              积分
                            </div>
                          )}
                          {selectedPaymentMethod === method.id && (
                            <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-amber-500">
                              <svg
                                className="h-3 w-3 text-white"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={3}
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 自动续费选项 */}
                  <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-2">
                    <input
                      type="checkbox"
                      id="autoRenew"
                      checked={autoRenew}
                      onChange={(e) => setAutoRenew(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                    />
                    <label
                      htmlFor="autoRenew"
                      className="text-xs text-slate-600"
                    >
                      到期自动续费
                    </label>
                  </div>
                </>
              )}
            </div>

            {/* 底部按钮区 - shrink-0 */}
            <div className="shrink-0 border-t border-slate-100 bg-white px-4 py-3">
              {isPaying ? (
                // 支付处理中显示取消按钮
                <button
                  onClick={handleCancelPayClick}
                  className="flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-bold text-slate-600 transition-all hover:bg-slate-50"
                >
                  取消支付
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      // 设置取消标志
                      isCancelledRef.current = true;
                      // 清除定时器
                      if (payTimerRef.current) {
                        clearInterval(payTimerRef.current);
                        payTimerRef.current = null;
                      }
                      if (payTimeoutRef.current) {
                        clearTimeout(payTimeoutRef.current);
                        payTimeoutRef.current = null;
                      }
                      setShowPaymentModal(false);
                      setIsPaying(false);
                      setCurrentOrderId(null);
                      // 刷新订单列表
                      try {
                        const res = await fetch("/api/user/vip-orders", {
                          credentials: "include",
                        });
                        if (res.ok) {
                          const data = await res.json();
                          if (data.success) {
                            setOrders(data.orders || []);
                          }
                        }
                      } catch (error) {
                        console.error("获取订单失败:", error);
                      }
                    }}
                    disabled={isProcessing}
                    className="flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-bold text-slate-600 transition-all hover:bg-slate-50 disabled:opacity-50"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleCreateOrderAndPay}
                    disabled={
                      isProcessing ||
                      (selectedPaymentMethod === "balance" &&
                        userBalance < selectedPlan.price * 10)
                    }
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 py-2.5 text-sm font-bold text-white shadow-md shadow-amber-500/20 transition-all hover:shadow-lg hover:shadow-amber-500/30 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                        处理中...
                      </>
                    ) : (
                      <>确认支付 ¥{selectedPlan.price}</>
                    )}
                  </button>
                </div>
              )}

              {!isPaying &&
                selectedPaymentMethod === "balance" &&
                userBalance < selectedPlan.price * 10 && (
                  <div className="mt-2 space-y-2">
                    <p className="text-center text-xs text-red-500">
                      当前余额不足，请充值或更换其他支付方式
                    </p>
                    <button
                      onClick={() => router.push("/profile/recharge?from=vip")}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-amber-500 bg-amber-50 py-2 text-xs font-bold text-amber-600 transition-all hover:bg-amber-100"
                    >
                      <Wallet size={14} />
                      立即充值
                    </button>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}

      {/* 取消支付二次确认弹窗 */}
      {showCancelConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3">
          <div className="w-full max-w-xs rounded-xl bg-white p-5 shadow-2xl">
            <div className="mb-4 text-center">
              <div className="mb-3 flex justify-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
                  <svg
                    className="h-6 w-6 text-amber-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                </div>
              </div>
              <h4 className="mb-2 text-base font-bold text-slate-800">
                确认取消支付？
              </h4>
              <p className="text-sm text-slate-500">
                取消后订单将保留在待支付列表中，您可以随时继续支付
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleContinuePay}
                className="flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-bold text-slate-600 transition-all hover:bg-slate-50"
              >
                继续支付
              </button>
              <button
                onClick={handleConfirmCancelPay}
                className="flex flex-1 items-center justify-center rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:shadow-lg"
              >
                取消支付
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 续费会员确认弹窗 */}
      {showRenewConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-2xl">
            <div className="mb-4 text-center">
              <div className="mb-3 flex justify-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
                  <Rocket className="h-6 w-6 text-amber-600" />
                </div>
              </div>
              <h4 className="mb-2 text-base font-bold text-slate-800">
                续费会员
              </h4>
              <p className="text-sm text-slate-500">
                续费后将在当前会员有效期基础上延长时长，您可以选择不同的会员等级进行续费。
              </p>
              {membership && (
                <div className="mt-3 rounded-lg bg-slate-50 p-3 text-left">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">当前等级</span>
                    <span className="font-bold text-slate-800">
                      {membership.levelName}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-sm">
                    <span className="text-slate-500">到期时间</span>
                    <span className="font-medium text-amber-600">
                      {new Date(membership.endDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowRenewConfirm(false)}
                className="flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-bold text-slate-600 transition-all hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={() => {
                  setShowRenewConfirm(false);
                  document
                    .getElementById("plans")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex flex-1 items-center justify-center rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:shadow-lg"
              >
                立即续费
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 自动续费确认弹窗 */}
      {showAutoRenewConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-2xl">
            <div className="mb-4 text-center">
              <div className="mb-3 flex justify-center">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${membership?.autoRenew ? "bg-emerald-100" : "bg-amber-100"}`}
                >
                  {membership?.autoRenew ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                  ) : (
                    <Clock className="h-6 w-6 text-amber-600" />
                  )}
                </div>
              </div>
              <h4 className="mb-2 text-base font-bold text-slate-800">
                {membership?.autoRenew ? "关闭自动续费" : "开启自动续费"}
              </h4>
              <p className="text-sm text-slate-500">
                {membership?.autoRenew
                  ? "关闭后，会员到期时将不会自动续费，您需要手动续费以继续享受会员权益。"
                  : "开启后，会员到期时将自动从您的账户余额中扣除续费金额，确保会员权益不间断。"}
              </p>
              {!membership?.autoRenew && (
                <div className="mt-3 rounded-lg bg-amber-50 p-3 text-left">
                  <p className="text-xs text-amber-600">
                    💡 提示：请确保账户余额充足，否则自动续费可能失败。
                  </p>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowAutoRenewConfirm(false)}
                className="flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-bold text-slate-600 transition-all hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={async () => {
                  setShowAutoRenewConfirm(false);
                  await handleToggleAutoRenew();
                }}
                className={`flex flex-1 items-center justify-center rounded-lg py-2.5 text-sm font-bold shadow-md transition-all hover:shadow-lg ${
                  membership?.autoRenew
                    ? "bg-red-500 text-white"
                    : "bg-gradient-to-r from-emerald-500 to-teal-500 text-white"
                }`}
              >
                {membership?.autoRenew ? "确认关闭" : "确认开启"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 订单记录弹窗 */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            {/* 头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3">
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-bold text-slate-800">我的订单</h3>
                <button
                  onClick={refreshOrders}
                  disabled={isLoadingOrders}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  {isLoadingOrders ? "刷新中..." : "刷新"}
                </button>
              </div>
              <button
                onClick={() => setShowOrderModal(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* 筛选区 */}
            <div className="shrink-0 border-b border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex flex-wrap gap-2">
                {/* 搜索框 */}
                <div className="relative min-w-[200px] flex-1">
                  <svg
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  <input
                    type="text"
                    placeholder="搜索订单号或会员等级"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                {/* 状态筛选 */}
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                >
                  <option value="all">全部状态</option>
                  <option value="pending">待支付</option>
                  <option value="paid">已支付</option>
                  <option value="cancelled">已取消</option>
                  <option value="failed">支付失败</option>
                </select>
                {/* 时间筛选 */}
                <select
                  value={orderTimeFilter}
                  onChange={(e) => setOrderTimeFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                >
                  <option value="all">全部时间</option>
                  <option value="7days">近7天</option>
                  <option value="30days">近30天</option>
                  <option value="90days">近90天</option>
                  <option value="1year">近一年</option>
                </select>
              </div>
            </div>

            {/* 订单列表 */}
            <div className="custom-scrollbar flex-1 overflow-y-auto px-4 py-3">
              {isLoadingOrders ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <div className="animate-pulse space-y-3">
                        <div className="h-4 w-1/3 rounded bg-slate-200"></div>
                        <div className="h-4 w-1/2 rounded bg-slate-200"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredOrders.length > 0 ? (
                <div className="space-y-3">
                  {filteredOrders.map((order) => {
                    const statusDisplay = getStatusDisplay(order.status);
                    console.log(
                      "订单状态:",
                      order.id,
                      order.status,
                      statusDisplay,
                    );
                    return (
                      <div
                        key={order.id}
                        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="truncate font-bold text-slate-800">
                                {order.levelName}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusDisplay.className}`}
                                title={`原始状态: ${order.status}`}
                              >
                                {statusDisplay.text}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-slate-500">
                              <span>有效期：{order.duration}天</span>
                              <span>·</span>
                              <span className="font-medium text-amber-600">
                                ¥{order.amount}
                              </span>
                              <span>·</span>
                              <span>
                                {getPaymentMethodText(order.paymentMethod)}
                              </span>
                            </div>
                            <div className="mt-1.5 text-xs text-slate-400">
                              <span>订单号: {order.id.slice(0, 16)}...</span>
                              <span className="mx-2">·</span>
                              <span>
                                {new Date(order.createdAt).toLocaleString()}
                              </span>
                            </div>
                          </div>

                          {/* 操作按钮 */}
                          <div className="flex shrink-0 items-center gap-2">
                            {order.status === "pending" && (
                              <>
                                <button
                                  onClick={() => {
                                    setShowOrderModal(false);
                                    // 使用setTimeout确保订单弹窗关闭后再打开支付弹窗
                                    setTimeout(() => {
                                      handleContinueOrderPay(order);
                                    }, 100);
                                  }}
                                  className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-white transition-all hover:bg-amber-600"
                                >
                                  继续支付
                                </button>
                                <button
                                  onClick={() => handleCancelOrder(order.id)}
                                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:bg-slate-50"
                                >
                                  取消
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                    <svg
                      className="h-8 w-8 text-slate-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                  </div>
                  <p className="text-slate-500">暂无订单记录</p>
                  <p className="mt-1 text-xs text-slate-400">
                    只显示近一年内的订单
                  </p>
                </div>
              )}
            </div>

            {/* 底部 */}
            <div className="shrink-0 border-t border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span>共 {filteredOrders.length} 条记录</span>
                <span>仅显示近一年订单</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
