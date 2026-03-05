"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  User,
  Briefcase,
  Camera,
  Sparkles,
  Phone,
  Mail,
  Zap,
  Check,
  Upload,
  Hash,
  ChevronDown,
  Award,
  Crown,
  Palette,
  CheckCircle2,
  Save,
  Loader2,
  X,
  ChevronRight,
  Trophy,
  Star,
  Eye,
  Shield,
  Smartphone,
  Link2,
  AlertCircle,
  Info,
  Edit3,
  ArrowRight,
  Lock,
  Clock,
  MapPin,
  Globe,
  Bell,
  Sun,
  Moon,
  Monitor,
  ExternalLink,
  Layout,
  HelpCircle,
  MessageSquare,
  DownloadCloud,
  Trash2,
} from "lucide-react";
import { getUserProfile, updateProfile } from "@/actions/profile";
import { getCurrentUser } from "@/actions/user";
import {
  getSecuritySettings,
  saveSecuritySettings,
  updatePassword,
  deleteAccount,
  checkAccountDeletion,
  cancelAccountDeletion,
} from "@/actions/settings";
import { getLoginDevices, kickDevice } from "@/actions/security";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

// --- 静态配置 ---
const roleMap = {
  user: "普通用户",
  creator: "创作者",
  admin: "管理员",
  super_admin: "超级管理员",
  moderator: "审核员",
};

const INDUSTRIES = [
  "互联网 / AI",
  "金融 / 投资",
  "教育 / 科研",
  "文化 / 传媒",
  "自由职业",
  "其他行业",
];
const POSITIONS = [
  "创始人",
  "产品经理",
  "全栈开发者",
  "设计师",
  "运营",
  "学生",
];
const GENDERS = [
  { value: 0, label: "请选择", icon: User },
  { value: 1, label: "男", icon: User },
  { value: 2, label: "女", icon: User },
];
const SYSTEM_AVATARS = [
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Alexander&backgroundColor=b6e3f4",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Felix&backgroundColor=d1d4f9",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Lisa&backgroundColor=ffdfbf",
  "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Tiger",
  "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Cat",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Nolan&backgroundColor=c0aede",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Jessica&backgroundColor=fdcce5",
  "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Bear",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Max&backgroundColor=c0aede",
  "https://api.dicebear.com/9.x/adventurer/svg?seed=Zoe&backgroundColor=ffd5dc",
  "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Dog",
  "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Rabbit",
];

// 👑 等级规则定义 (知阁规范)
// 新用户默认：0 XP，Lv.1 知阁萌新
const LEVEL_RULES = [
  {
    lv: 1,
    xp: 0,
    title: "知阁萌新",
    color: "text-blue-500",
    bg: "bg-blue-400",
    border: "border-blue-200",
    privileges: ["基础下载/上传", "每日签到 +5 XP"],
    desc: "刚加入知阁的新手，开始你的成长之旅",
  },
  {
    lv: 2,
    xp: 100,
    title: "进阶学徒",
    color: "text-emerald-500",
    bg: "bg-emerald-500",
    border: "border-emerald-200",
    privileges: ["每日签到积分 +10%", "专属身份标识"],
    desc: "完成基础资料完善，正式开启知阁之旅",
  },
  {
    lv: 3,
    xp: 500,
    title: "资深行家",
    color: "text-blue-500",
    bg: "bg-blue-500",
    border: "border-blue-200",
    privileges: ["提现手续费降至 3%", "优先审核通道"],
    desc: "积极分享资源，成为社区活跃成员",
  },
  {
    lv: 4,
    xp: 2000,
    title: "领域专家",
    color: "text-violet-500",
    bg: "bg-violet-500",
    border: "border-violet-200",
    privileges: ["购买资源 9.5 折", "专属客服"],
    desc: "在某个领域深耕，获得社区认可",
  },
  {
    lv: 5,
    xp: 5000,
    title: "传奇宗师",
    color: "text-amber-500",
    bg: "bg-amber-500",
    border: "border-amber-200",
    privileges: ["提现手续费 1%", "全站流量扶持", "年度礼盒"],
    desc: "知阁顶级用户，享受最高权益",
  },
];

// 经验值获取规则说明 - 具体数值
// 注意：选择系统默认头像不给 XP，只有上传自定义头像才给
const XP_RULES = [
  {
    action: "完善个人资料",
    xp: 10,
    unit: "项",
    desc: "每完善一项资料（昵称、职位、行业等）",
    example: "设置昵称 +10 XP",
  },
  {
    action: "上传自定义头像",
    xp: 20,
    unit: "次",
    desc: "上传自己的头像（选择系统头像不给 XP）",
    example: "上传头像 +20 XP",
  },
  {
    action: "发布资源",
    xp: 20,
    unit: "篇",
    desc: "每发布一篇资源并通过审核",
    example: "发布资源 +20 XP",
  },
  {
    action: "资源被下载",
    xp: 5,
    unit: "次",
    desc: "你的资源每被下载一次",
    example: "被下载 1 次 +5 XP",
  },
  {
    action: "每日签到",
    xp: 5,
    unit: "天",
    desc: "每天签到可获得经验值",
    example: "今日签到 +5 XP",
  },
  {
    action: "社交账号绑定",
    xp: 20,
    unit: "个",
    desc: "每绑定一个社交账号",
    example: "绑定微信 +20 XP",
  },
];

// 检查头像是否为系统默认头像
function isSystemAvatar(url: string): boolean {
  return (
    SYSTEM_AVATARS.some((sysUrl) =>
      url?.includes(sysUrl.split("?")[1]?.split("&")[0] || ""),
    ) || url?.includes("dicebear.com")
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    | "profile"
    | "security"
    | "notifications"
    | "privacy"
    | "personalization"
    | "help"
  >("profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>({
    nickname: "",
    gender: 0,
    position: "",
    industry: "",
    bio: "",
    phone: "",
    email: "",
  });
  const [refreshKey, setRefreshKey] = useState(0);

  const [avatarUrl, setAvatarUrl] = useState(SYSTEM_AVATARS[0]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [socials, setSocials] = useState({
    wechat: false,
    alipay: false,
    weibo: false,
    qq: false,
  });

  // 游戏化状态
  const [completeness, setCompleteness] = useState(0);
  const [currentXP, setCurrentXP] = useState(0);
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);

  // 绑定弹窗状态
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [phoneForm, setPhoneForm] = useState({ phone: "", code: "" });
  const [emailForm, setEmailForm] = useState({ email: "", code: "" });
  const [countdown, setCountdown] = useState(0);
  const [phoneError, setPhoneError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [codeError, setCodeError] = useState("");

  // 账号安全状态
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [securitySettings, setSecuritySettings] = useState({
    loginAlert: true,
    twoFactor: false,
    sessionManagement: true,
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteCode, setDeleteCode] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletionCheck, setDeletionCheck] = useState<any>(null);
  const [checkingDeletion, setCheckingDeletion] = useState(false);
  const [showCancelDeletionModal, setShowCancelDeletionModal] = useState(false);

  // 登录历史
  const [loginHistory, setLoginHistory] = useState<
    Array<{
      id: string;
      time: string;
      device: string;
      ip: string;
      location: string | null;
      current: boolean;
    }>
  >([]);
  const [loadingSecurity, setLoadingSecurity] = useState(false);

  // 输入框引用
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadData();
    loadSecurityData();
  }, []);

  async function loadSecurityData() {
    setLoadingSecurity(true);
    try {
      // 获取安全设置
      const securityRes = await getSecuritySettings();
      if (securityRes.success && securityRes.data) {
        setSecuritySettings({
          loginAlert: securityRes.data.loginAlert,
          twoFactor: securityRes.data.twoFactor,
          sessionManagement: securityRes.data.sessionManagement,
        });
      }

      // 获取登录设备
      const devicesRes = await getLoginDevices();
      if (devicesRes.success && devicesRes.data) {
        setLoginHistory(
          devicesRes.data.map((device: any) => ({
            id: device.id,
            time: device.lastActive,
            device: device.deviceName,
            ip: device.ip,
            location: device.location,
            current: device.isCurrent,
          })),
        );
      }
    } catch (error) {
      console.error("加载安全数据失败:", error);
    } finally {
      setLoadingSecurity(false);
    }
  }

  // 🔥 核心逻辑：实时计算完整度和经验值
  // 新用户默认：0 XP，Lv.1 知阁萌新
  // 经验值获取规则：
  // - 完善资料项（昵称、职位、行业、手机、简介、标签、性别）：+10 XP/项
  // - 上传自定义头像（非系统头像）：+20 XP
  // - 社交账号绑定：+20 XP/个
  // - 发布资源、被下载、每日签到：由后端计算
  useEffect(() => {
    let score = 0;
    let earnedXP = 0;
    const totalWeight = 8;

    // 计算资料完整度和对应经验值（只有用户主动填写的才算）
    if (profile.nickname?.trim()) {
      score++;
      earnedXP += 10;
    }
    if (profile.industry?.trim()) {
      score++;
      earnedXP += 10;
    }
    if (profile.position?.trim()) {
      score++;
      earnedXP += 10;
    }
    if (profile.phone?.trim()) {
      score++;
      earnedXP += 10;
    }
    if (profile.bio?.trim()) {
      score++;
      earnedXP += 10;
    }
    if (tags.length > 0) {
      score++;
      earnedXP += 10;
    }
    if (
      profile.gender !== 0 &&
      profile.gender !== undefined &&
      profile.gender !== null
    ) {
      score++;
      earnedXP += 10;
    }

    // 社交账号绑定计入完整度，但经验值单独计算
    const socialCount = Object.values(socials).filter(Boolean).length;
    if (socialCount > 0) {
      score++;
    }
    earnedXP += socialCount * 20; // 每个社交账号 +20 XP

    // 资料完整度百分比
    const comp = Math.floor((score / totalWeight) * 100);
    setCompleteness(comp);

    // 设置当前经验值
    // 注意：这里只计算前端能获取的经验值（完善资料、绑定社交）
    // 发布资源、被下载、签到等经验值应从数据库获取
    setCurrentXP(earnedXP);
  }, [profile, tags, socials]);

  // 倒计时
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  async function loadData(forceUpdate = false) {
    setLoading(true);
    try {
      const res = await getUserProfile();
      if (res.success && res.data) {
        const userData = res.data;
        console.log("从数据库获取的用户信息:", userData);

        if (userData.avatar) setAvatarUrl(userData.avatar);
        setProfile((prev: any) => ({ ...prev, ...userData }));

        if (userData.tags) {
          setTags(
            typeof userData.tags === "string"
              ? userData.tags.split(",").filter((t) => t.trim())
              : userData.tags || [],
          );
        }

        setSocials({
          wechat: !!userData.wechatId,
          alipay: !!userData.alipayId,
          weibo: !!userData.weiboId,
          qq: !!userData.qqId,
        });

        // 更新localStorage中的用户信息
        const storedUser = localStorage.getItem("zhige_user");
        if (storedUser) {
          const localUser = JSON.parse(storedUser);
          const updatedUser = { ...localUser, ...userData };
          console.log("更新localStorage用户信息:", updatedUser);
          localStorage.setItem("zhige_user", JSON.stringify(updatedUser));
        } else {
          // 如果localStorage中没有用户信息，创建一个
          const newUser = {
            ...userData,
            id: userData.id || "",
            nickname: userData.nickname || "",
            avatar: userData.avatar || "",
          };
          console.log("创建新的localStorage用户信息:", newUser);
          localStorage.setItem("zhige_user", JSON.stringify(newUser));
        }

        // 触发自定义事件，通知同一标签页中的其他组件更新用户信息
        window.dispatchEvent(new Event("userLogin"));
      } else {
        toast.error(res.message || "加载用户资料失败，请先登录");
        router.push("/auth/login");
        return;
      }
    } catch (error) {
      console.error("加载数据失败:", error);
      toast.error("网络请求失败，请检查网络连接");
    } finally {
      setLoading(false);
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) return toast.error("图片需小于 5MB");
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
        toast.success("图片读取成功");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setProfile((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile((prev: any) => ({
      ...prev,
      [name]: name === "gender" ? parseInt(value) : value,
    }));
  };

  const toggleSocial = (key: keyof typeof socials) => {
    setSocials((prev) => ({ ...prev, [key]: !prev[key] }));
    toast.info(socials[key] ? "已解除绑定" : "模拟授权成功");
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  // 验证手机号
  const validatePhone = (phone: string) => {
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phone) {
      setPhoneError("请输入手机号");
      return false;
    }
    if (!phoneRegex.test(phone)) {
      setPhoneError("请输入正确的手机号");
      return false;
    }
    setPhoneError("");
    return true;
  };

  // 验证邮箱
  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError("请输入邮箱");
      return false;
    }
    if (!emailRegex.test(email)) {
      setEmailError("请输入正确的邮箱");
      return false;
    }
    setEmailError("");
    return true;
  };

  // 验证验证码
  const validateCode = (code: string) => {
    if (!code) {
      setCodeError("请输入验证码");
      return false;
    }
    if (code.length !== 6 || !/^\d+$/.test(code)) {
      setCodeError("请输入6位数字验证码");
      return false;
    }
    setCodeError("");
    return true;
  };

  // 发送验证码
  const sendCode = (type: "phone" | "email") => {
    if (type === "phone") {
      if (!validatePhone(phoneForm.phone)) {
        return;
      }
    } else {
      if (!validateEmail(emailForm.email)) {
        return;
      }
    }

    setCountdown(60);
    toast.success(`验证码已发送至${type === "phone" ? "手机" : "邮箱"}`);

    // 自动聚焦到验证码输入框
    setTimeout(() => {
      if (type === "phone") {
        codeInputRef.current?.focus();
      }
    }, 100);
  };

  // 绑定手机号
  const bindPhone = async () => {
    console.log("开始绑定手机号:", phoneForm);

    if (!validatePhone(phoneForm.phone)) {
      console.log("手机号验证失败");
      return;
    }
    if (!validateCode(phoneForm.code)) {
      console.log("验证码验证失败");
      return;
    }

    // 显示加载状态
    toast.loading("正在绑定手机号...");

    // 更新本地状态
    const updatedProfile = { ...profile, phone: phoneForm.phone };
    setProfile(updatedProfile);
    setShowPhoneModal(false);
    setPhoneForm({ phone: "", code: "" });
    setPhoneError("");
    setCodeError("");

    // 自动提交到后端
    try {
      const formData = new FormData();

      // 从后端获取正确的用户 ID
      const currentUserRes = await getCurrentUser();
      if (!currentUserRes.success || !currentUserRes.user) {
        toast.error("获取用户信息失败，请重新登录");
        return;
      }
      const currentUserId = currentUserRes.user.id;
      console.log("当前用户ID:", currentUserId);

      // 构建提交数据
      formData.set("avatar", avatarUrl);
      formData.set("tags", tags.join(","));
      formData.set("nickname", updatedProfile.nickname || "");
      formData.set("gender", String(updatedProfile.gender || 0));
      formData.set("position", updatedProfile.position || "");
      formData.set("industry", updatedProfile.industry || "");
      formData.set("bio", updatedProfile.bio || "");
      formData.set("phone", updatedProfile.phone);
      formData.set("email", updatedProfile.email || "");
      formData.set("wechatId", socials.wechat ? "bound" : "");
      formData.set("alipayId", socials.alipay ? "bound" : "");
      formData.set("weiboId", socials.weibo ? "bound" : "");
      formData.set("qqId", socials.qq ? "bound" : "");
      formData.set("userId", currentUserId);

      console.log("提交数据:", Object.fromEntries(formData));

      const res = await updateProfile(formData);
      console.log("后端响应:", res);

      if (res.success) {
        toast.success("手机号绑定成功");
        // 更新本地存储
        const storedUser = localStorage.getItem("zhige_user");
        if (storedUser) {
          const user = JSON.parse(storedUser);
          const updatedUser = { ...user, phone: updatedProfile.phone };
          localStorage.setItem("zhige_user", JSON.stringify(updatedUser));
        }
        loadData(true);
      } else {
        toast.error(res.message || "绑定失败，请稍后重试");
        // 回滚状态
        setProfile(profile);
      }
    } catch (error) {
      console.error("绑定失败:", error);
      toast.error("网络请求失败，请检查网络连接");
      // 回滚状态
      setProfile(profile);
    }
  };

  // 绑定邮箱
  const bindEmail = async () => {
    console.log("开始绑定邮箱:", emailForm);

    if (!validateEmail(emailForm.email)) {
      console.log("邮箱验证失败");
      return;
    }
    if (!validateCode(emailForm.code)) {
      console.log("验证码验证失败");
      return;
    }

    // 显示加载状态
    toast.loading("正在绑定邮箱...");

    // 更新本地状态
    const updatedProfile = { ...profile, email: emailForm.email };
    setProfile(updatedProfile);
    setShowEmailModal(false);
    setEmailForm({ email: "", code: "" });
    setEmailError("");
    setCodeError("");

    // 自动提交到后端
    try {
      const formData = new FormData();

      // 从后端获取正确的用户 ID
      const currentUserRes = await getCurrentUser();
      if (!currentUserRes.success || !currentUserRes.user) {
        toast.error("获取用户信息失败，请重新登录");
        return;
      }
      const currentUserId = currentUserRes.user.id;
      console.log("当前用户ID:", currentUserId);

      // 构建提交数据
      formData.set("avatar", avatarUrl);
      formData.set("tags", tags.join(","));
      formData.set("nickname", updatedProfile.nickname || "");
      formData.set("gender", String(updatedProfile.gender || 0));
      formData.set("position", updatedProfile.position || "");
      formData.set("industry", updatedProfile.industry || "");
      formData.set("bio", updatedProfile.bio || "");
      formData.set("phone", updatedProfile.phone || "");
      formData.set("email", updatedProfile.email);
      formData.set("wechatId", socials.wechat ? "bound" : "");
      formData.set("alipayId", socials.alipay ? "bound" : "");
      formData.set("weiboId", socials.weibo ? "bound" : "");
      formData.set("qqId", socials.qq ? "bound" : "");
      formData.set("userId", currentUserId);

      console.log("提交数据:", Object.fromEntries(formData));

      const res = await updateProfile(formData);
      console.log("后端响应:", res);

      if (res.success) {
        toast.success("邮箱绑定成功");
        // 更新本地存储
        const storedUser = localStorage.getItem("zhige_user");
        if (storedUser) {
          const user = JSON.parse(storedUser);
          const updatedUser = { ...user, email: updatedProfile.email };
          localStorage.setItem("zhige_user", JSON.stringify(updatedUser));
        }
        loadData(true);
      } else {
        toast.error(res.message || "绑定失败，请稍后重试");
        // 回滚状态
        setProfile(profile);
      }
    } catch (error) {
      console.error("绑定失败:", error);
      toast.error("网络请求失败，请检查网络连接");
      // 回滚状态
      setProfile(profile);
    }
  };

  async function handleSubmit(formData: FormData) {
    setSaving(true);

    const submitData = {
      avatar: avatarUrl,
      tags: tags.join(","),
      nickname: profile.nickname,
      gender: profile.gender,
      position: profile.position,
      industry: profile.industry,
      bio: profile.bio,
      phone: profile.phone,
      email: profile.email,
      wechatId: socials.wechat ? "bound" : "",
      alipayId: socials.alipay ? "bound" : "",
      weiboId: socials.weibo ? "bound" : "",
      qqId: socials.qq ? "bound" : "",
    };

    formData.set("avatar", submitData.avatar);
    formData.set("tags", submitData.tags);
    formData.set("nickname", submitData.nickname);
    formData.set("gender", String(submitData.gender));
    formData.set("position", submitData.position);
    formData.set("industry", submitData.industry);
    formData.set("bio", submitData.bio);
    formData.set("phone", submitData.phone);
    formData.set("email", submitData.email);
    formData.set("wechatId", submitData.wechatId);
    formData.set("alipayId", submitData.alipayId);
    formData.set("weiboId", submitData.weiboId);
    formData.set("qqId", submitData.qqId);

    // 从后端获取正确的用户 ID
    const currentUserRes = await getCurrentUser();
    if (!currentUserRes.success || !currentUserRes.user) {
      toast.error("获取用户信息失败，请重新登录");
      router.push("/auth/login");
      setSaving(false);
      return;
    }
    const currentUserId = currentUserRes.user.id;
    formData.set("userId", currentUserId);

    let isSuccess = false;
    try {
      const res = await updateProfile(formData);
      if (res.success) {
        isSuccess = true;
        toast.success(res.message);
      } else {
        toast.error(res.message || "保存失败，请稍后重试");
      }
    } catch (error) {
      toast.error("网络请求失败，请检查网络连接");
    }

    setSaving(false);

    if (isSuccess) {
      const stored = localStorage.getItem("zhige_user");
      let baseUser = stored ? JSON.parse(stored) : { id: currentUserId };
      const updatedUser = { ...baseUser, ...submitData, id: currentUserId };
      localStorage.setItem("zhige_user", JSON.stringify(updatedUser));
      setProfile({ ...updatedUser });
      setRefreshKey((prev) => prev + 1);
      // 触发自定义事件，通知同一标签页中的其他组件更新用户信息
      window.dispatchEvent(new Event("userLogin"));
      loadData(true);
    }
  }

  // 计算账号安全评分
  const calculateSecurityScore = () => {
    let score = 0;
    if (profile.phone) score += 25;
    if (profile.email) score += 25;
    if (Object.values(socials).filter(Boolean).length > 0) score += 20;
    if (securitySettings.twoFactor) score += 20;
    if (securitySettings.loginAlert) score += 10;
    return Math.min(100, score);
  };

  // 保存安全设置
  const handleSaveSecuritySettings = async (
    newSettings: typeof securitySettings,
  ) => {
    try {
      const res = await saveSecuritySettings(newSettings);
      if (res.success) {
        toast.success(res.message);
        setSecuritySettings(newSettings);
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.error("保存失败，请稍后重试");
    }
  };

  // 下线设备
  const handleKickDevice = async (deviceId: string) => {
    try {
      const res = await kickDevice(deviceId);
      if (res.success) {
        toast.success(res.message);
        // 重新加载登录设备列表
        loadSecurityData();
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.error("下线失败，请稍后重试");
    }
  };

  // 修改密码
  const handlePasswordChange = async () => {
    if (!passwordForm.currentPassword) {
      toast.error("请输入当前密码");
      return;
    }
    if (!passwordForm.newPassword) {
      toast.error("请输入新密码");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("两次输入的新密码不一致");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error("新密码至少需要6个字符");
      return;
    }

    try {
      const res = await updatePassword(
        passwordForm.currentPassword,
        passwordForm.newPassword,
      );
      if (res.success) {
        toast.success(res.message);
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.error("修改密码失败，请稍后重试");
    }
  };

  // 检查账号注销条件
  const handleCheckDeletion = async () => {
    setCheckingDeletion(true);
    try {
      const res = await checkAccountDeletion();
      if (res.success) {
        setDeletionCheck(res.data);
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.error("检查失败，请稍后重试");
    } finally {
      setCheckingDeletion(false);
    }
  };

  // 注销账号
  const handleAccountDelete = async () => {
    if (!deleteCode) {
      toast.error("请输入验证码");
      return;
    }

    setIsDeleting(true);
    try {
      const res = await deleteAccount(deleteCode);
      if (res.success) {
        toast.success(res.message);
        setShowDeleteModal(false);
        setDeleteCode("");
        // 跳转到登录页
        setTimeout(() => {
          localStorage.removeItem("zhige_user");
          router.push("/auth/login");
        }, 3000);
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.error("注销失败，请稍后重试");
    } finally {
      setIsDeleting(false);
    }
  };

  // 撤销账号注销
  const handleCancelDeletion = async () => {
    try {
      const res = await cancelAccountDeletion();
      if (res.success) {
        toast.success(res.message);
        setShowCancelDeletionModal(false);
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.error("撤销失败，请稍后重试");
    }
  };

  // 发送注销验证码
  const sendDeleteCode = () => {
    setCountdown(60);
    toast.success("验证码已发送至您的邮箱");
  };

  // 计算当前等级信息
  const calcLevelInfo = (xp: number, role: string = "USER") => {
    // 管理员直接最高等级
    if (role === "ADMIN" || role === "SUPER_ADMIN") {
      return { cur: LEVEL_RULES[4], next: null, needXP: 0 };
    }
    // 查找当前等级
    const cur =
      [...LEVEL_RULES].reverse().find((r) => xp >= r.xp) || LEVEL_RULES[0];
    // 查找下一等级
    const next = LEVEL_RULES.find((r) => r.lv === cur.lv + 1);
    // 计算还需多少XP升级
    const needXP = next ? next.xp - xp : 0;
    return { cur, next, needXP };
  };

  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState("USER");
  const [levelInfo, setLevelInfo] = useState({
    cur: LEVEL_RULES[0],
    next: LEVEL_RULES[1] as any,
    needXP: LEVEL_RULES[1].xp,
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("zhige_user");
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUser(userData);
          setUserRole(userData.role || "USER");
        } catch (error) {
          console.error("解析用户信息失败:", error);
        }
      }
    }
  }, []);

  useEffect(() => {
    const info = calcLevelInfo(currentXP, userRole);
    setLevelInfo(info);
  }, [currentXP, userRole]);

  const curLvl = levelInfo.cur;
  const nextLvl = levelInfo.next;
  const progressPercent = nextLvl
    ? Math.min(
        100,
        Math.max(0, ((currentXP - curLvl.xp) / (nextLvl.xp - curLvl.xp)) * 100),
      )
    : 100;

  // 头像放大查看弹窗
  const AvatarModal = () => (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-4 backdrop-blur-sm"
      onClick={() => setShowAvatarModal(false)}
    >
      <div
        className="relative w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setShowAvatarModal(false)}
          className="absolute -top-12 right-0 p-2 text-white/80 hover:text-white"
        >
          <X size={24} />
        </button>
        <img
          src={avatarUrl}
          alt="avatar"
          className="h-auto w-full rounded-2xl shadow-2xl"
        />
      </div>
    </div>
  );

  // 手机号绑定弹窗
  const PhoneModal = () => (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={() => setShowPhoneModal(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800">绑定手机号</h3>
          <button
            onClick={() => setShowPhoneModal(false)}
            className="rounded-full p-2 hover:bg-slate-50"
          >
            <X size={20} className="text-slate-400" />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">
              手机号码
            </label>
            <input
              ref={phoneInputRef}
              type="tel"
              value={phoneForm.phone}
              onChange={(e) => {
                const value = e.target.value;
                setPhoneForm((prev) => ({ ...prev, phone: value }));
                if (value) {
                  validatePhone(value);
                } else {
                  setPhoneError("");
                }
              }}
              onFocus={() => setPhoneError("")}
              className={`h-12 w-full rounded-xl border px-4 text-sm focus:border-transparent focus:ring-2 focus:ring-indigo-500 ${phoneError ? "border-rose-400 bg-rose-50" : "border-slate-200 bg-white"}`}
              placeholder="请输入手机号"
              autoFocus
            />
            {phoneError && (
              <p className="mt-1 text-xs text-rose-500">{phoneError}</p>
            )}
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">
              验证码
            </label>
            <div className="flex gap-3">
              <input
                ref={codeInputRef}
                type="text"
                value={phoneForm.code}
                onChange={(e) => {
                  const value = e.target.value;
                  setPhoneForm((prev) => ({ ...prev, code: value }));
                  if (value) {
                    validateCode(value);
                  } else {
                    setCodeError("");
                  }
                }}
                onFocus={() => setCodeError("")}
                className={`h-12 flex-1 rounded-xl border px-4 text-sm focus:border-transparent focus:ring-2 focus:ring-indigo-500 ${codeError ? "border-rose-400 bg-rose-50" : "border-slate-200 bg-white"}`}
                placeholder="请输入验证码"
              />
              <button
                onClick={() => sendCode("phone")}
                disabled={countdown > 0}
                className="h-12 whitespace-nowrap rounded-xl bg-indigo-500 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-600 disabled:bg-slate-300"
              >
                {countdown > 0 ? `${countdown}s` : "获取验证码"}
              </button>
            </div>
            {codeError && (
              <p className="mt-1 text-xs text-rose-500">{codeError}</p>
            )}
          </div>
          <button
            onClick={bindPhone}
            className="h-12 w-full rounded-xl bg-indigo-500 font-medium text-white transition-colors hover:bg-indigo-600"
          >
            确认绑定
          </button>
        </div>
      </div>
    </div>
  );

  // 邮箱绑定弹窗
  const EmailModal = () => (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={() => setShowEmailModal(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800">绑定邮箱</h3>
          <button
            onClick={() => setShowEmailModal(false)}
            className="rounded-full p-2 hover:bg-slate-50"
          >
            <X size={20} className="text-slate-400" />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">
              邮箱地址
            </label>
            <input
              ref={emailInputRef}
              type="email"
              value={emailForm.email}
              onChange={(e) => {
                const value = e.target.value;
                setEmailForm((prev) => ({ ...prev, email: value }));
                if (value) {
                  validateEmail(value);
                } else {
                  setEmailError("");
                }
              }}
              onFocus={() => setEmailError("")}
              className={`h-12 w-full rounded-xl border px-4 text-sm focus:border-transparent focus:ring-2 focus:ring-indigo-500 ${emailError ? "border-rose-400 bg-rose-50" : "border-slate-200 bg-white"}`}
              placeholder="请输入邮箱"
              autoFocus
            />
            {emailError && (
              <p className="mt-1 text-xs text-rose-500">{emailError}</p>
            )}
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">
              验证码
            </label>
            <div className="flex gap-3">
              <input
                type="text"
                value={emailForm.code}
                onChange={(e) => {
                  const value = e.target.value;
                  setEmailForm((prev) => ({ ...prev, code: value }));
                  if (value) {
                    validateCode(value);
                  } else {
                    setCodeError("");
                  }
                }}
                onFocus={() => setCodeError("")}
                className={`h-12 flex-1 rounded-xl border px-4 text-sm focus:border-transparent focus:ring-2 focus:ring-indigo-500 ${codeError ? "border-rose-400 bg-rose-50" : "border-slate-200 bg-white"}`}
                placeholder="请输入验证码"
              />
              <button
                onClick={() => sendCode("email")}
                disabled={countdown > 0}
                className="h-12 whitespace-nowrap rounded-xl bg-indigo-500 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-600 disabled:bg-slate-300"
              >
                {countdown > 0 ? `${countdown}s` : "获取验证码"}
              </button>
            </div>
            {codeError && (
              <p className="mt-1 text-xs text-rose-500">{codeError}</p>
            )}
          </div>
          <button
            onClick={bindEmail}
            className="h-12 w-full rounded-xl bg-indigo-500 font-medium text-white transition-colors hover:bg-indigo-600"
          >
            确认绑定
          </button>
        </div>
      </div>
    </div>
  );

  // 账号注销确认弹窗
  const DeleteAccountModal = () => (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={() => setShowDeleteModal(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800">注销账号</h3>
          <button
            onClick={() => setShowDeleteModal(false)}
            className="rounded-full p-2 hover:bg-slate-50"
          >
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        {!deletionCheck ? (
          <div className="mb-6 space-y-4">
            <div className="rounded-lg bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle size={20} className="mt-0.5 text-red-500" />
                <div className="text-sm text-slate-700">
                  <div className="font-medium text-red-600">
                    注销账号将导致以下后果：
                  </div>
                  <ul className="mt-2 space-y-1 text-sm text-slate-600">
                    <li>• 所有个人资料和发布的内容将被删除</li>
                    <li>• 账号内的积分将被清空</li>
                    <li>• 账号将在7天后永久删除</li>
                    <li>• 7天内可撤销注销操作</li>
                  </ul>
                </div>
              </div>
            </div>
            <button
              onClick={handleCheckDeletion}
              disabled={checkingDeletion}
              className="h-12 w-full rounded-xl bg-indigo-500 font-medium text-white transition-colors hover:bg-indigo-600 disabled:bg-slate-300"
            >
              {checkingDeletion ? (
                <Loader2 className="mx-auto animate-spin" size={16} />
              ) : (
                "开始检测账号状态"
              )}
            </button>
          </div>
        ) : (
          <div className="mb-6 space-y-4">
            <div className="rounded-lg bg-blue-50 p-4">
              <div className="flex items-start gap-3">
                <Info size={20} className="mt-0.5 text-blue-500" />
                <div className="text-sm text-slate-700">
                  <div className="font-medium text-blue-600">
                    账号状态检测结果
                  </div>
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-emerald-500" />
                      <span>用户角色检查：普通用户</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-emerald-500" />
                      <span>帖子：{deletionCheck.postsCount} 篇</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-emerald-500" />
                      <span>资源：{deletionCheck.resourcesCount} 个</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-emerald-500" />
                      <span>积分：{deletionCheck.points} 点</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {deletionCheck.warnings.length > 0 && (
              <div className="rounded-lg bg-amber-50 p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle size={20} className="mt-0.5 text-amber-500" />
                  <div className="text-sm text-slate-700">
                    <div className="font-medium text-amber-600">注意事项：</div>
                    <ul className="mt-2 space-y-1 text-sm text-slate-600">
                      {deletionCheck.warnings.map(
                        (warning: string, index: number) => (
                          <li key={index}>• {warning}</li>
                        ),
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                验证码
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={deleteCode}
                  onChange={(e) => setDeleteCode(e.target.value)}
                  className="h-12 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                  placeholder="请输入验证码"
                />
                <button
                  onClick={sendDeleteCode}
                  disabled={countdown > 0}
                  className="h-12 whitespace-nowrap rounded-xl bg-indigo-500 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-600 disabled:bg-slate-300"
                >
                  {countdown > 0 ? `${countdown}s` : "获取验证码"}
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletionCheck(null);
                }}
                className="h-12 flex-1 rounded-xl border border-slate-300 bg-white font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleAccountDelete}
                disabled={isDeleting || !deletionCheck.canDelete}
                className="h-12 flex-1 rounded-xl bg-red-500 font-medium text-white transition-colors hover:bg-red-600 disabled:bg-slate-300"
              >
                {isDeleting ? (
                  <Loader2 className="mx-auto animate-spin" size={16} />
                ) : (
                  "确认注销"
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // 撤销账号注销弹窗
  const CancelDeletionModal = () => (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={() => setShowCancelDeletionModal(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800">撤销账号注销</h3>
          <button
            onClick={() => setShowCancelDeletionModal(false)}
            className="rounded-full p-2 hover:bg-slate-50"
          >
            <X size={20} className="text-slate-400" />
          </button>
        </div>
        <div className="mb-6 space-y-3">
          <div className="rounded-lg bg-blue-50 p-4">
            <div className="flex items-start gap-3">
              <Info size={20} className="mt-0.5 text-blue-500" />
              <div className="text-sm text-slate-700">
                <div className="font-medium text-blue-600">撤销账号注销</div>
                <p className="mt-2 text-sm text-slate-600">
                  您确定要撤销账号注销申请吗？撤销后，您的账号将恢复正常状态。
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowCancelDeletionModal(false)}
            className="h-12 flex-1 rounded-xl border border-slate-300 bg-white font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            取消
          </button>
          <button
            onClick={handleCancelDeletion}
            className="h-12 flex-1 rounded-xl bg-indigo-500 font-medium text-white transition-colors hover:bg-indigo-600"
          >
            确认撤销
          </button>
        </div>
      </div>
    </div>
  );

  // 等级规则弹窗
  const LevelRulesModal = () => (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={() => setShowLevelModal(false)}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
              <Trophy size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">知阁等级体系</h3>
              <p className="text-xs text-slate-500">
                通过活跃行为获取经验值，解锁更多权益
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowLevelModal(false)}
            className="rounded-full p-2 hover:bg-slate-50"
          >
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* 当前等级状态 */}
          <div className="mb-6 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-full text-lg font-bold text-white ${curLvl.bg}`}
                >
                  Lv.{curLvl.lv}
                </div>
                <div>
                  <div className={`text-lg font-bold ${curLvl.color}`}>
                    {curLvl.title}
                  </div>
                  <div className="text-sm text-slate-500">{curLvl.desc}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-indigo-600">
                  {currentXP}
                </div>
                <div className="text-xs text-slate-400">当前 XP</div>
              </div>
            </div>

            {nextLvl ? (
              <>
                <div className="mb-3">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-600">升级进度</span>
                    <span className="font-medium text-indigo-600">
                      还需 {nextLvl.xp - currentXP} XP 升至 Lv.{nextLvl.lv}
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-white">
                    <div
                      className={`h-full ${curLvl.bg} transition-all duration-500`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* 升级建议 */}
                <div className="rounded-lg bg-white/70 p-3">
                  <div className="flex items-start gap-2">
                    <Sparkles size={16} className="mt-0.5 text-amber-500" />
                    <div className="text-sm text-slate-600">
                      <span className="font-medium">升级建议：</span>
                      {levelInfo.needXP <= 50
                        ? `再完善 ${Math.ceil(levelInfo.needXP / 10)} 项资料即可升级！`
                        : levelInfo.needXP <= 100
                          ? `发布 ${Math.ceil(levelInfo.needXP / 20)} 篇资源或绑定社交账号可快速升级`
                          : `持续活跃，每天签到 + 发布资源，约 ${Math.ceil(levelInfo.needXP / 25)} 天可升级`}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-lg bg-amber-50 p-4 text-center">
                <Crown size={24} className="mx-auto mb-2 text-amber-500" />
                <div className="font-bold text-amber-700">
                  恭喜！您已达到最高等级
                </div>
                <div className="text-sm text-amber-600">
                  作为传奇宗师，您享有知阁最高权益
                </div>
              </div>
            )}
          </div>

          {/* 等级体系说明 */}
          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4">
            <h4 className="mb-2 flex items-center gap-2 font-bold text-slate-700">
              <Info size={16} className="text-indigo-500" />
              等级规则说明
            </h4>
            <ul className="space-y-1 text-sm text-slate-600">
              <li>
                • 新用户注册后默认为{" "}
                <span className="font-medium text-slate-800">
                  Lv.1 知阁萌新
                </span>
                ，经验值为{" "}
                <span className="font-medium text-slate-800">0 XP</span>
              </li>
              <li>• 通过完善资料、发布资源、每日签到等行为获取经验值</li>
              <li>• 经验值达到等级要求后自动升级，解锁对应权益</li>
              <li>• 等级越高，享有的平台权益越多</li>
            </ul>
          </div>

          {/* 等级列表 */}
          <div className="mb-6 space-y-3">
            <h4 className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <Trophy size={16} className="text-amber-500" />
              等级权益一览
            </h4>
            {LEVEL_RULES.map((rule) => {
              const isCurrent = currentXP >= rule.xp;
              const nextRule = LEVEL_RULES[rule.lv];
              const xpRange = nextRule
                ? `${rule.xp} - ${nextRule.xp - 1}`
                : `${rule.xp}+`;
              const isUnlocked = currentXP >= rule.xp;
              return (
                <div
                  key={rule.lv}
                  className={`flex items-start gap-3 rounded-xl border p-4 ${isCurrent ? "border-indigo-300 bg-indigo-50/50" : isUnlocked ? "border-emerald-200 bg-emerald-50/30" : "border-slate-200 bg-white"}`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${isUnlocked ? rule.bg : "bg-slate-300"}`}
                  >
                    {rule.lv}
                  </div>
                  <div className="flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <span
                        className={`font-bold ${isUnlocked ? rule.color : "text-slate-400"}`}
                      >
                        {rule.title}
                      </span>
                      <span className="text-xs text-slate-400">
                        {xpRange} XP
                      </span>
                      {isCurrent && (
                        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-600">
                          当前
                        </span>
                      )}
                      {isUnlocked && !isCurrent && (
                        <CheckCircle2 size={14} className="text-emerald-500" />
                      )}
                    </div>
                    <div className="mb-2 text-xs text-slate-500">
                      {rule.desc}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {rule.privileges.map((p, i) => (
                        <span
                          key={i}
                          className={`rounded border px-2 py-0.5 text-xs ${isUnlocked ? "border-indigo-100 bg-white text-slate-600" : "border-slate-100 bg-white text-slate-400"}`}
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 经验值获取 */}
          <div className="space-y-3">
            <h4 className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <Zap size={16} className="text-yellow-500" />
              经验值获取方式
            </h4>
            <div className="grid grid-cols-1 gap-3">
              {XP_RULES.map((rule, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
                      <span className="text-lg font-bold text-indigo-600">
                        +{rule.xp}
                      </span>
                    </div>
                    <div>
                      <div className="font-medium text-slate-700">
                        {rule.action}
                      </div>
                      <div className="text-xs text-slate-500">{rule.desc}</div>
                      <div className="mt-1 text-xs text-indigo-500">
                        {rule.example}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400">{rule.unit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading)
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="animate-spin text-indigo-500" size={32} />
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">个人设置</h1>
          <p className="mt-1 text-sm text-slate-500">
            管理您的个人资料和账号信息
          </p>
        </div>

        {/* 等级卡片 */}
        <div
          onClick={() => setShowLevelModal(true)}
          className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-100 bg-gradient-to-r from-indigo-50 to-blue-50 px-4 py-3 shadow-sm transition-all hover:from-indigo-100 hover:to-blue-100 hover:shadow-md"
        >
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-full font-bold text-white shadow-md ${curLvl.bg}`}
          >
            LV{curLvl.lv}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <div className={`text-sm font-bold ${curLvl.color}`}>
                {curLvl.title}
              </div>
              <span className="text-xs text-slate-500">{currentXP} XP</span>
            </div>
            <div className="text-xs text-slate-400">{curLvl.desc}</div>
          </div>
          <ChevronRight size={16} className="text-indigo-400" />
        </div>
      </div>

      {/* Tab 页签 */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab("profile")}
          className={`px-6 py-3 text-sm font-medium transition-all duration-200 ${activeTab === "profile" ? "border-b-2 border-indigo-500 text-indigo-600" : "text-slate-500 hover:text-slate-700"}`}
        >
          基本资料
        </button>
        <button
          onClick={() => setActiveTab("security")}
          className={`px-6 py-3 text-sm font-medium transition-all duration-200 ${activeTab === "security" ? "border-b-2 border-indigo-500 text-indigo-600" : "text-slate-500 hover:text-slate-700"}`}
        >
          账号安全
        </button>
        <button
          onClick={() => setActiveTab("notifications")}
          className={`px-6 py-3 text-sm font-medium transition-all duration-200 ${activeTab === "notifications" ? "border-b-2 border-indigo-500 text-indigo-600" : "text-slate-500 hover:text-slate-700"}`}
        >
          通知设置
        </button>
        <button
          onClick={() => setActiveTab("privacy")}
          className={`px-6 py-3 text-sm font-medium transition-all duration-200 ${activeTab === "privacy" ? "border-b-2 border-indigo-500 text-indigo-600" : "text-slate-500 hover:text-slate-700"}`}
        >
          隐私设置
        </button>
        <button
          onClick={() => setActiveTab("personalization")}
          className={`px-6 py-3 text-sm font-medium transition-all duration-200 ${activeTab === "personalization" ? "border-b-2 border-indigo-500 text-indigo-600" : "text-slate-500 hover:text-slate-700"}`}
        >
          个性化
        </button>
        <button
          onClick={() => setActiveTab("help")}
          className={`px-6 py-3 text-sm font-medium transition-all duration-200 ${activeTab === "help" ? "border-b-2 border-indigo-500 text-indigo-600" : "text-slate-500 hover:text-slate-700"}`}
        >
          帮助与支持
        </button>
      </div>

      {/* 主要内容区 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 左侧：头像和账号安全 */}
        <div className="space-y-4 lg:col-span-4">
          {/* 头像卡片 - 精致小巧版 */}
          <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="text-center">
              <div
                className="group relative mx-auto mb-3 h-24 w-24 cursor-pointer"
                onClick={() => setShowAvatarModal(true)}
              >
                <img
                  src={avatarUrl}
                  alt="avatar"
                  className="border-3 h-full w-full rounded-full border-white object-cover shadow-md transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/30 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <Eye size={18} className="text-white" />
                </div>
                {curLvl.lv >= 5 && (
                  <div className="absolute -right-1 -top-1 rounded-full border-2 border-white bg-amber-400 p-1 text-white shadow-sm">
                    <Crown size={12} />
                  </div>
                )}
              </div>
              <h3 className="text-base font-bold text-slate-800">
                {profile.nickname || "未设置昵称"}
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                {roleMap[user?.role as keyof typeof roleMap] || "普通用户"}
              </p>
            </div>

            <div className="mt-4 space-y-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 text-xs font-medium text-white shadow-sm transition-all duration-200 hover:bg-slate-800 hover:shadow-md active:scale-95"
              >
                <Upload size={14} />
                上传头像
              </button>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
              />

              <div className="grid grid-cols-6 gap-1.5">
                {SYSTEM_AVATARS.slice(0, 12).map((url, idx) => (
                  <button
                    key={idx}
                    onClick={() => setAvatarUrl(url)}
                    className={`aspect-square overflow-hidden rounded-md border-2 transition-all duration-200 ${avatarUrl === url ? "border-indigo-500 ring-1 ring-indigo-100" : "border-transparent hover:border-slate-300"}`}
                  >
                    <img
                      src={url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 账号安全评分 */}
          <div className="rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-5 text-white shadow-xl shadow-purple-300/20">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 text-xl font-bold shadow-lg backdrop-blur-sm">
                <Shield size={24} />
              </div>
              <div>
                <div className="text-lg font-bold">账号安全</div>
                <div className="text-xs opacity-90">保护您的账号安全</div>
              </div>
            </div>

            <div className="mb-4 text-center">
              <div className="text-4xl font-bold">
                {calculateSecurityScore()}
              </div>
              <div className="text-sm opacity-80">安全评分</div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-green-300 via-yellow-300 to-red-300 transition-all duration-500"
                  style={{ width: `${calculateSecurityScore()}%` }}
                />
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span>手机号绑定</span>
                <span
                  className={
                    profile.phone
                      ? "font-medium text-green-300"
                      : "font-medium text-red-300"
                  }
                >
                  {profile.phone ? "已绑定" : "未绑定"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>邮箱绑定</span>
                <span
                  className={
                    profile.email
                      ? "font-medium text-green-300"
                      : "font-medium text-red-300"
                  }
                >
                  {profile.email ? "已绑定" : "未绑定"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>社交账号</span>
                <span
                  className={
                    Object.values(socials).filter(Boolean).length > 0
                      ? "font-medium text-green-300"
                      : "font-medium text-red-300"
                  }
                >
                  {Object.values(socials).filter(Boolean).length > 0
                    ? "已绑定"
                    : "未绑定"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>两步验证</span>
                <span
                  className={
                    securitySettings.twoFactor
                      ? "font-medium text-green-300"
                      : "font-medium text-red-300"
                  }
                >
                  {securitySettings.twoFactor ? "已开启" : "未开启"}
                </span>
              </div>
            </div>
          </div>

          {/* 等级进度 - 亮色系优化版 */}
          <div className="rounded-2xl bg-gradient-to-br from-indigo-500 via-blue-500 to-sky-400 p-5 text-white shadow-xl shadow-blue-300/20">
            {/* 当前等级信息 */}
            <div className="mb-4 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 text-xl font-bold shadow-lg backdrop-blur-sm">
                LV{curLvl.lv}
              </div>
              <div className="flex-1">
                <div className="text-lg font-bold">{curLvl.title}</div>
                <div className="text-xs opacity-90">{curLvl.desc}</div>
              </div>
            </div>

            {/* 经验值显示 */}
            <div className="mb-4 flex items-end justify-between">
              <div>
                <div className="text-xs opacity-80">当前经验值</div>
                <div className="text-2xl font-bold">
                  {currentXP} <span className="text-sm opacity-60">XP</span>
                </div>
              </div>
              {nextLvl && (
                <div className="text-right">
                  <div className="text-xs opacity-80">下一级</div>
                  <div className="text-sm font-bold text-cyan-200">
                    {nextLvl.xp} XP
                  </div>
                </div>
              )}
            </div>

            {/* 进度条 */}
            {nextLvl ? (
              <>
                <div className="mb-3 h-3 overflow-hidden rounded-full bg-white/20 shadow-inner">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-green-300 to-yellow-300 transition-all duration-500 ease-out"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="mb-4 flex items-center justify-between text-xs">
                  <span className="opacity-90">
                    距离 {""}
                    <span className="font-bold text-cyan-200">
                      LV{nextLvl.lv}
                    </span>{" "}
                    {""}
                    还需
                  </span>
                  <span className="font-bold text-cyan-200">
                    {nextLvl.xp - currentXP} XP
                  </span>
                </div>

                {/* 升级提示 */}
                <div className="mb-4 rounded-lg bg-white/15 p-3 text-xs shadow-inner backdrop-blur-sm">
                  <div className="flex items-start gap-2">
                    <Sparkles size={14} className="mt-0.5 text-yellow-300" />
                    <span className="opacity-95">
                      {levelInfo.needXP <= 50
                        ? `再完善 ${Math.ceil(levelInfo.needXP / 10)} 项资料即可升级！`
                        : levelInfo.needXP <= 100
                          ? `发布 ${Math.ceil(levelInfo.needXP / 20)} 篇资源可快速升级`
                          : `约 ${Math.ceil(levelInfo.needXP / 25)} 天可升级`}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div className="mb-4 rounded-lg bg-amber-400/20 p-3 text-center backdrop-blur-sm">
                <Crown size={24} className="mx-auto mb-2 text-amber-300" />
                <div className="text-sm font-bold">已达最高等级</div>
                <div className="text-xs opacity-80">享受知阁最高权益</div>
              </div>
            )}

            <button
              onClick={() => setShowLevelModal(true)}
              className="w-full rounded-lg bg-white/10 py-2.5 text-xs font-medium shadow-md transition-all duration-200 hover:bg-white/20 hover:shadow-lg active:scale-95"
            >
              查看等级规则
            </button>
          </div>
        </div>

        {/* 右侧：根据标签显示不同内容 */}
        <div className="lg:col-span-8">
          {/* 基本资料标签页 */}
          {activeTab === "profile" && (
            <form
              key={refreshKey}
              action={handleSubmit}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
            >
              {/* 基本信息 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <User size={16} className="text-indigo-500" />
                  基本信息
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      昵称
                    </label>
                    <input
                      name="nickname"
                      value={profile?.nickname || ""}
                      onChange={handleInputChange}
                      className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      placeholder={profile?.nickname ? "" : "请输入昵称"}
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      性别
                    </label>
                    <div className="relative">
                      <select
                        name="gender"
                        value={profile?.gender ?? 0}
                        onChange={handleSelectChange}
                        className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      >
                        {GENDERS.map((g) => (
                          <option key={g.value} value={g.value}>
                            {g.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                        size={14}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      职位
                    </label>
                    <div className="relative">
                      <select
                        name="position"
                        value={profile?.position || ""}
                        onChange={handleSelectChange}
                        className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">请选择职位</option>
                        {POSITIONS.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                        size={14}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      行业
                    </label>
                    <div className="relative">
                      <select
                        name="industry"
                        value={profile?.industry || ""}
                        onChange={handleSelectChange}
                        className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">请选择行业</option>
                        {INDUSTRIES.map((i) => (
                          <option key={i} value={i}>
                            {i}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                        size={14}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 个人简介 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Edit3 size={16} className="text-indigo-500" />
                  个人简介
                </h3>
                <textarea
                  name="bio"
                  value={profile?.bio || ""}
                  onChange={handleInputChange}
                  className="h-20 w-full resize-none rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                  placeholder={profile?.bio ? "" : "简单介绍一下自己..."}
                />
              </div>

              {/* 标签 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Hash size={16} className="text-indigo-500" />
                  个人标签
                </h3>
                <div className="flex min-h-[40px] flex-wrap gap-2 rounded-lg border border-slate-300 bg-white p-2.5">
                  {tags.map((t, i) => (
                    <span
                      key={i}
                      className="flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-indigo-600 shadow-sm"
                    >
                      {t}
                      <button
                        type="button"
                        onClick={() => setTags(tags.filter((x) => x !== t))}
                        className="ml-0.5 hover:text-red-500"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                    className="min-w-[100px] flex-1 bg-transparent text-sm outline-none"
                    placeholder={
                      tags.length === 0 ? "输入标签，按回车添加..." : ""
                    }
                  />
                </div>
              </div>

              {/* 社交账号 */}
              <div className="flex-1 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Link2 size={16} className="text-indigo-500" />
                  社交账号绑定
                </h3>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    {
                      k: "wechat",
                      n: "微信",
                      icon: "/icons/wechat.png",
                      c: "text-green-600",
                      b: "bg-green-50",
                    },
                    {
                      k: "alipay",
                      n: "支付宝",
                      icon: "/icons/alipay.png",
                      c: "text-blue-600",
                      b: "bg-blue-50",
                    },
                    {
                      k: "weibo",
                      n: "微博",
                      icon: "/icons/xinlang.png",
                      c: "text-red-600",
                      b: "bg-red-50",
                    },
                    {
                      k: "qq",
                      n: "QQ",
                      icon: "/icons/qq.png",
                      c: "text-sky-600",
                      b: "bg-sky-50",
                    },
                  ].map((item) => {
                    const isBound = socials[item.k as keyof typeof socials];
                    return (
                      <div
                        key={item.k}
                        onClick={() =>
                          toggleSocial(item.k as keyof typeof socials)
                        }
                        className={`flex cursor-pointer flex-col items-center gap-1 rounded-lg border p-2 transition-all duration-200 ${isBound ? "border-indigo-200 bg-indigo-50/50" : "border-slate-200 hover:border-slate-300"}`}
                        style={{ height: "80px" }}
                      >
                        <img
                          src={item.icon}
                          alt={item.n}
                          className="h-7 w-7 rounded-lg"
                        />
                        <div className="text-center">
                          <div className="text-xs font-medium text-slate-700">
                            {item.n}
                          </div>
                          <div
                            className={`text-[10px] ${isBound ? "text-indigo-500" : "text-slate-400"}`}
                          >
                            {isBound ? "已绑定" : "去绑定"}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 保存按钮 - 精致小巧版 */}
              <div className="border-t border-slate-100 bg-white p-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs text-slate-500">
                    资料完整度: {""}
                    <span className="font-bold text-indigo-600">
                      {completeness}%
                    </span>
                    {completeness < 100 && (
                      <span className="ml-2 text-[10px] text-slate-400">
                        (完善资料可获得经验值)
                      </span>
                    )}
                  </div>
                  <button
                    disabled={saving}
                    className="flex items-center gap-1.5 rounded-lg bg-indigo-500 px-5 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-indigo-600 hover:shadow-md active:scale-95 disabled:bg-slate-300"
                  >
                    {saving ? (
                      <Loader2 className="animate-spin" size={14} />
                    ) : (
                      <Save size={16} />
                    )}
                    {saving ? "保存中..." : "保存更改"}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* 账号安全标签页 */}
          {activeTab === "security" && (
            <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              {/* 密码修改 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Lock size={16} className="text-indigo-500" />
                  密码管理
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      当前密码
                    </label>
                    <input
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          currentPassword: e.target.value,
                        })
                      }
                      className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      placeholder="请输入当前密码"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      新密码
                    </label>
                    <input
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          newPassword: e.target.value,
                        })
                      }
                      className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      placeholder="请输入新密码"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      确认新密码
                    </label>
                    <input
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          confirmPassword: e.target.value,
                        })
                      }
                      className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      placeholder="请确认新密码"
                    />
                  </div>
                  <button
                    onClick={handlePasswordChange}
                    className="h-10 w-full rounded-lg bg-indigo-500 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-indigo-600 hover:shadow-md active:scale-95"
                  >
                    修改密码
                  </button>
                </div>
              </div>

              {/* 安全设置 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Shield size={16} className="text-indigo-500" />
                  安全设置
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        登录提醒
                      </div>
                      <div className="text-xs text-slate-400">
                        登录时接收邮件通知
                      </div>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        checked={securitySettings.loginAlert}
                        onChange={(e) => {
                          const newSettings = {
                            ...securitySettings,
                            loginAlert: e.target.checked,
                          };
                          handleSaveSecuritySettings(newSettings);
                        }}
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-500 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        两步验证
                      </div>
                      <div className="text-xs text-slate-400">
                        使用验证码登录
                      </div>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        checked={securitySettings.twoFactor}
                        onChange={(e) => {
                          const newSettings = {
                            ...securitySettings,
                            twoFactor: e.target.checked,
                          };
                          handleSaveSecuritySettings(newSettings);
                        }}
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-500 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        会话管理
                      </div>
                      <div className="text-xs text-slate-400">
                        自动管理登录会话
                      </div>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        checked={securitySettings.sessionManagement}
                        onChange={(e) => {
                          const newSettings = {
                            ...securitySettings,
                            sessionManagement: e.target.checked,
                          };
                          handleSaveSecuritySettings(newSettings);
                        }}
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-500 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                    </label>
                  </div>
                </div>
              </div>

              {/* 登录设备管理 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Smartphone size={16} className="text-indigo-500" />
                  登录设备
                </h3>
                <div className="space-y-2">
                  {loginHistory.map((device) => (
                    <div
                      key={device.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
                          <Smartphone size={16} className="text-indigo-500" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-slate-700">
                            {device.device}
                          </div>
                          <div className="text-xs text-slate-400">
                            {device.time} · {device.location}
                          </div>
                        </div>
                      </div>
                      {device.current ? (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-600">
                          当前设备
                        </span>
                      ) : (
                        <button
                          onClick={() => handleKickDevice(device.id)}
                          className="text-xs text-red-500 hover:text-red-700"
                        >
                          下线
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* 账号注销 */}
              <div className="flex-1 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <AlertCircle size={16} className="text-red-500" />
                  账号注销
                </h3>
                <div className="rounded-lg border border-red-100 bg-red-50 p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle size={18} className="mt-0.5 text-red-500" />
                    <div>
                      <div className="text-sm font-medium text-red-600">
                        注销账号
                      </div>
                      <div className="mt-1 text-xs text-slate-600">
                        注销账号将删除所有个人数据，30天内可恢复，超过30天将永久删除。
                      </div>
                      <button
                        onClick={() => setShowDeleteModal(true)}
                        className="mt-3 rounded-lg bg-red-500 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-red-600"
                      >
                        注销账号
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 通知设置标签页 */}
          {activeTab === "notifications" && (
            <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              {/* 消息通知 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Bell size={16} className="text-indigo-500" />
                  消息通知
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        系统通知
                      </div>
                      <div className="text-xs text-slate-400">
                        接收平台系统消息
                      </div>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-500 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        活动通知
                      </div>
                      <div className="text-xs text-slate-400">
                        接收平台活动和促销信息
                      </div>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-500 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        资源更新
                      </div>
                      <div className="text-xs text-slate-400">
                        关注的资源有更新时通知
                      </div>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-500 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        评论回复
                      </div>
                      <div className="text-xs text-slate-400">
                        收到评论和回复时通知
                      </div>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-500 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                    </label>
                  </div>
                </div>
              </div>

              {/* 通知方式 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Mail size={16} className="text-indigo-500" />
                  通知方式
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        站内信
                      </div>
                      <div className="text-xs text-slate-400">
                        在平台内接收通知
                      </div>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-500 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        邮件
                      </div>
                      <div className="text-xs text-slate-400">
                        通过邮箱接收通知
                      </div>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-500 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        短信
                      </div>
                      <div className="text-xs text-slate-400">
                        通过短信接收重要通知
                      </div>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input type="checkbox" className="peer sr-only" />
                      <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-500 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                    </label>
                  </div>
                </div>
              </div>

              {/* 通知频率 */}
              <div className="flex-1 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Clock size={16} className="text-indigo-500" />
                  通知频率
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      邮件通知频率
                    </label>
                    <div className="relative">
                      <select className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500">
                        <option value="immediate">即时通知</option>
                        <option value="daily">每日摘要</option>
                        <option value="weekly">每周摘要</option>
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                        size={14}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      免打扰时间
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="relative">
                        <select className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500">
                          {Array.from({ length: 24 }, (_, i) => (
                            <option key={i} value={i}>
                              {i.toString().padStart(2, "0")}:00
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                          size={14}
                        />
                      </div>
                      <div className="relative">
                        <select className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500">
                          {Array.from({ length: 24 }, (_, i) => (
                            <option key={i} value={i}>
                              {i.toString().padStart(2, "0")}:00
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                          size={14}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 隐私设置标签页 */}
          {activeTab === "privacy" && (
            <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              {/* 个人信息可见性 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Eye size={16} className="text-indigo-500" />
                  个人信息可见性
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        个人资料
                      </div>
                      <div className="text-xs text-slate-400">
                        其他用户是否可以查看你的个人资料
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500">
                        <option value="public">公开</option>
                        <option value="followers">仅关注者</option>
                        <option value="private">私密</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        动态
                      </div>
                      <div className="text-xs text-slate-400">
                        其他用户是否可以查看你的动态
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500">
                        <option value="public">公开</option>
                        <option value="followers">仅关注者</option>
                        <option value="private">私密</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* 数据管理 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <DownloadCloud size={16} className="text-indigo-500" />
                  数据管理
                </h3>
                <div className="space-y-3">
                  <div className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50">
                    <div className="flex items-center">
                      <div className="mr-3 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-50">
                        <DownloadCloud size={16} className="text-indigo-500" />
                      </div>
                      <div className="min-w-[150px]">
                        <div className="text-sm font-medium text-slate-700">
                          导出个人数据
                        </div>
                        <div className="text-xs text-slate-400">
                          导出你的所有个人数据
                        </div>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-slate-400" />
                  </div>
                  <div className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50">
                    <div className="flex items-center">
                      <div className="mr-3 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-50">
                        <Trash2 size={16} className="text-indigo-500" />
                      </div>
                      <div className="min-w-[150px]">
                        <div className="text-sm font-medium text-slate-700">
                          删除个人数据
                        </div>
                        <div className="text-xs text-slate-400">
                          删除你的部分或全部个人数据
                        </div>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-slate-400" />
                  </div>
                </div>
              </div>

              {/* 第三方应用授权 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Link2 size={16} className="text-indigo-500" />
                  第三方应用授权
                </h3>
                <div className="space-y-3">
                  <div className="rounded-lg border border-slate-200 bg-white p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                          <ExternalLink size={16} className="text-slate-500" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-slate-700">
                            示例应用
                          </div>
                          <div className="text-xs text-slate-400">
                            已授权访问你的基本信息
                          </div>
                        </div>
                      </div>
                      <button className="text-xs text-red-500 hover:text-red-700">
                        取消授权
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400">
                    你还没有授权任何第三方应用
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 个性化设置标签页 */}
          {activeTab === "personalization" && (
            <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              {/* 界面主题 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Palette size={16} className="text-indigo-500" />
                  界面主题
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <button className="flex flex-col items-center justify-center rounded-lg border-2 border-indigo-500 bg-white p-3 transition-all duration-200">
                    <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100">
                      <Sun size={20} className="text-amber-500" />
                    </div>
                    <span className="text-xs font-medium text-indigo-600">
                      浅色模式
                    </span>
                  </button>
                  <button className="flex flex-col items-center justify-center rounded-lg border-2 border-transparent bg-slate-50 p-3 transition-all duration-200 hover:border-slate-300">
                    <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-slate-800">
                      <Moon size={20} className="text-slate-200" />
                    </div>
                    <span className="text-xs font-medium text-slate-700">
                      深色模式
                    </span>
                  </button>
                  <button className="flex flex-col items-center justify-center rounded-lg border-2 border-transparent bg-slate-50 p-3 transition-all duration-200 hover:border-slate-300">
                    <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-r from-slate-100 to-slate-800">
                      <Monitor size={20} className="text-slate-400" />
                    </div>
                    <span className="text-xs font-medium text-slate-700">
                      跟随系统
                    </span>
                  </button>
                </div>
              </div>

              {/* 语言设置 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Globe size={16} className="text-indigo-500" />
                  语言设置
                </h3>
                <div className="space-y-3">
                  <div className="relative">
                    <select className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500">
                      <option value="zh-CN">简体中文</option>
                      <option value="en-US">English</option>
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      size={14}
                    />
                  </div>
                </div>
              </div>

              {/* 布局偏好 */}
              <div className="flex-1 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Layout size={16} className="text-indigo-500" />
                  布局偏好
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        紧凑布局
                      </div>
                      <div className="text-xs text-slate-400">
                        减少元素间距，显示更多内容
                      </div>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input type="checkbox" className="peer sr-only" />
                      <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-500 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-700">
                        侧边栏固定
                      </div>
                      <div className="text-xs text-slate-400">
                        保持侧边栏始终可见
                      </div>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-500 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 帮助与支持标签页 */}
          {activeTab === "help" && (
            <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              {/* 常见问题 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <HelpCircle size={16} className="text-indigo-500" />
                  常见问题
                </h3>
                <div className="space-y-2">
                  {[
                    {
                      title: "如何修改密码？",
                      desc: "在账号安全设置中，您可以修改您的密码。",
                    },
                    {
                      title: "如何绑定手机号？",
                      desc: "在基本资料设置中，点击手机号旁边的绑定按钮，按照提示完成绑定。",
                    },
                    {
                      title: "如何注销账号？",
                      desc: "在账号安全设置中，点击账号注销按钮，按照提示完成注销操作。",
                    },
                    {
                      title: "如何获取经验值？",
                      desc: "通过完善资料、发布资源、每日签到等行为获取经验值。",
                    },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="rounded-lg border border-slate-200 bg-white p-3"
                    >
                      <div className="mb-1 text-sm font-medium text-slate-700">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-500">{item.desc}</div>
                    </div>
                  ))}
                </div>
                <button className="mt-3 w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50">
                  查看更多问题
                </button>
              </div>

              {/* 联系客服 */}
              <div className="border-b border-slate-100 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <MessageSquare size={16} className="text-indigo-500" />
                  联系客服
                </h3>
                <div className="space-y-3">
                  <div className="rounded-lg border border-slate-200 bg-white p-4">
                    <div className="mb-3 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
                        <MessageSquare size={16} className="text-indigo-500" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-700">
                          在线客服
                        </div>
                        <div className="text-xs text-slate-400">
                          工作时间：9:00-18:00
                        </div>
                      </div>
                    </div>
                    <button className="w-full rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-600">
                      立即咨询
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-slate-200 bg-white p-3">
                      <div className="mb-1 text-xs font-medium text-slate-400">
                        邮箱
                      </div>
                      <div className="text-sm font-medium text-slate-700">
                        support@zhige.com
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-3">
                      <div className="mb-1 text-xs font-medium text-slate-400">
                        电话
                      </div>
                      <div className="text-sm font-medium text-slate-700">
                        400-123-4567
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 反馈建议 */}
              <div className="flex-1 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Edit3 size={16} className="text-indigo-500" />
                  反馈建议
                </h3>
                <div className="space-y-3">
                  <textarea
                    className="h-32 w-full resize-none rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-800 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                    placeholder="请输入您的反馈或建议..."
                  />
                  <button className="w-full rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-600">
                    提交反馈
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 弹窗 */}
      {showAvatarModal && <AvatarModal />}
      {showPhoneModal && <PhoneModal />}
      {showEmailModal && <EmailModal />}
      {showLevelModal && <LevelRulesModal />}
      {showDeleteModal && <DeleteAccountModal />}
      {showCancelDeletionModal && <CancelDeletionModal />}
    </div>
  );
}
