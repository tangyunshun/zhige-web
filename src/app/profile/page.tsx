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
} from "lucide-react";
import { getUserProfile, updateProfile } from "@/actions/profile";
import { getCurrentUser } from "@/actions/user";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

// --- 静态配置 ---
const roleMap = {
  user: "普通用户",
  vip: "VIP会员",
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
    xp: 500,
    title: "进阶学徒",
    color: "text-emerald-500",
    bg: "bg-emerald-500",
    border: "border-emerald-200",
    privileges: ["每日签到积分 +10%", "专属身份标识"],
    desc: "完成基础资料完善，正式开启知阁之旅",
  },
  {
    lv: 3,
    xp: 2000,
    title: "资深行家",
    color: "text-blue-500",
    bg: "bg-blue-500",
    border: "border-blue-200",
    privileges: ["提现手续费降至 3%", "优先审核通道"],
    desc: "积极分享资源，成为社区活跃成员",
  },
  {
    lv: 4,
    xp: 8000,
    title: "领域专家",
    color: "text-violet-500",
    bg: "bg-violet-500",
    border: "border-violet-200",
    privileges: ["购买资源 9.5 折", "专属客服"],
    desc: "在某个领域深耕，获得社区认可",
  },
  {
    lv: 5,
    xp: 20000,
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
    ageRange: "",
    location: "",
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

  // 表单验证错误状态
  const [nicknameError, setNicknameError] = useState("");
  const [genderError, setGenderError] = useState("");
  const [ageRangeError, setAgeRangeError] = useState("");

  // 输入框引用
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);
  const nicknameInputRef = useRef<HTMLInputElement>(null);
  const ageRangeSelectRef = useRef<HTMLSelectElement>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // 从 API 获取最新数据
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            // 用户已登录，加载用户资料
            loadData();
          } else {
            // 用户未登录，重定向到首页
            localStorage.removeItem("zhige_user");
            localStorage.removeItem("zhige_token");
            document.cookie = "zhige_token=; path=/; max-age=0;";
            window.location.href = "/?auth=login&redirect=/profile";
          }
        } else {
          // 用户未登录，重定向到首页
          localStorage.removeItem("zhige_user");
          localStorage.removeItem("zhige_token");
          document.cookie = "zhige_token=; path=/; max-age=0;";
          window.location.href = "/?auth=login&redirect=/profile";
        }
      } catch (error) {
        // 发生错误，重定向到首页
        localStorage.removeItem("zhige_user");
        localStorage.removeItem("zhige_token");
        document.cookie = "zhige_token=; path=/; max-age=0;";
        window.location.href = "/?auth=login&redirect=/profile";
      }
    };

    checkAuth();
  }, []);

  // 🔥 核心逻辑：计算完整度和经验值
  // 使用useMemo缓存计算结果，避免每次渲染都重新计算
  const { completeness, earnedXP } = React.useMemo(() => {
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
    return { completeness: comp, earnedXP };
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

        console.log("用户数据:", userData);
        if (userData.avatar) setAvatarUrl(userData.avatar);

        // 检查是否有location字段，如果没有则自动获取
        if (!userData.location) {
          try {
            const locationRes = await fetch("/api/auth/location");
            if (locationRes.ok) {
              const locationData = await locationRes.json();
              if (locationData.success && locationData.location) {
                userData.location = locationData.location;
                console.log("自动获取的地理位置:", locationData.location);

                // 自动保存地理位置到数据库
                try {
                  const formData = new FormData();
                  const currentUserRes = await getCurrentUser();
                  if (currentUserRes.success && currentUserRes.user) {
                    const currentUserId = currentUserRes.user.id;
                    formData.set("location", locationData.location);
                    formData.set("userId", currentUserId);
                    await updateProfile(formData);
                    console.log("地理位置已保存到数据库");
                  }
                } catch (saveError) {
                  console.error("保存地理位置失败:", saveError);
                }
              }
            }
          } catch (error) {
            console.error("获取地理位置失败:", error);
          }
        }

        setProfile((prev: any) => ({ ...prev, ...userData }));
        setCurrentXP(userData.experience || 0);
        console.log("设置经验值:", userData.experience);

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
          const updatedUser = {
            ...localUser,
            ...userData,
            role: (userData as any).role || localUser.role || "user",
          };
          console.log("更新localStorage用户信息:", updatedUser);
          console.log(
            "角色信息 - localUser:",
            localUser.role,
            "userData:",
            (userData as any).role,
            "最终:",
            updatedUser.role,
          );
          localStorage.setItem("zhige_user", JSON.stringify(updatedUser));
        } else {
          const newUser = {
            id: (userData as any).id || "",
            username: (userData as any).username || "",
            nickname: (userData as any).nickname || "",
            role: (userData as any).role || "user",
            avatar: (userData as any).avatar || "",
            location: userData.location || "",
          };
          console.log("创建新的localStorage用户信息:", newUser);
          localStorage.setItem("zhige_user", JSON.stringify(newUser));
        }

        // 触发自定义事件，通知同一标签页中的其他组件更新用户信息
        window.dispatchEvent(new Event("userLogin"));
      } else {
        toast.error(res.message || "加载用户资料失败，请先登录");
        // 清除登录状态并跳转到首页打开登录弹窗
        localStorage.removeItem("zhige_user");
        localStorage.removeItem("zhige_token");
        document.cookie = "zhige_token=; path=/; max-age=0;";
        window.location.href = "/?auth=login";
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

  // 优化输入处理，使用防抖减少频繁更新
  const debounce = (func: Function, delay: number) => {
    let timeoutId: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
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

  const handleRadioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  // 优化标签输入，使用防抖减少频繁更新
  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  // 优化标签输入框的onChange事件，使用防抖
  const handleTagInputChange = debounce(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setTagInput(e.target.value);
    },
    100,
  );

  // 验证手机号
  const validatePhone = (phone: string) => {
    const phoneRegex = /^1[3-9]\d{9}$/;
    console.log("validatePhone called with:", phone);
    if (!phone || phone.trim() === "") {
      console.log("Setting phone error: 请输入手机号");
      setPhoneError("请输入手机号");
      return false;
    }
    if (!phoneRegex.test(phone)) {
      console.log("Setting phone error: 请输入正确的手机号");
      setPhoneError("请输入正确的手机号");
      return false;
    }
    console.log("Clearing phone error");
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

    // 先验证手机号
    const isPhoneValid = validatePhone(phoneForm.phone);

    // 只有手机号验证通过后，才验证验证码
    let isCodeValid = true;
    if (isPhoneValid) {
      isCodeValid = validateCode(phoneForm.code);
    }

    if (!isPhoneValid || !isCodeValid) {
      console.log("表单验证失败");
      // 滚动到错误信息位置
      setTimeout(() => {
        const errorElement = document.querySelector(".text-rose-500");
        if (errorElement) {
          errorElement.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);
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
      formData.set("ageRange", updatedProfile.ageRange || "");
      formData.set("location", updatedProfile.location || "");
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
      formData.set("ageRange", updatedProfile.ageRange || "");
      formData.set("location", updatedProfile.location || "");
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
    // 重置错误状态
    setNicknameError("");
    setAgeRangeError("");

    // 获取当前用户 ID
    const currentUserRes = await getCurrentUser();
    if (!currentUserRes.success || !currentUserRes.user) {
      toast.error("获取用户信息失败，请重新登录");
      return;
    }
    const currentUserId = currentUserRes.user.id;

    // 表单验证
    let hasError = false;
    let firstErrorRef: React.RefObject<HTMLElement> | null = null;

    if (!profile.nickname || profile.nickname.trim() === "") {
      setNicknameError("请输入昵称");
      hasError = true;
      if (!firstErrorRef) firstErrorRef = nicknameInputRef as any;
    }
    if (!profile.ageRange || profile.ageRange === "") {
      setAgeRangeError("请选择年龄段");
      hasError = true;
      if (!firstErrorRef) firstErrorRef = ageRangeSelectRef as any;
    }

    if (hasError) {
      // 滚动到第一个有错误的字段
      setTimeout(() => {
        if (firstErrorRef?.current) {
          firstErrorRef.current.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
          firstErrorRef.current.focus();
        } else {
          // 如果没有可聚焦的元素，滚动到表单顶部
          const formElement = document.querySelector("form");
          if (formElement) {
            formElement.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      }, 100);
      return;
    }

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
      ageRange: profile.ageRange,
      location: profile.location,
      wechatId: socials.wechat ? "bound" : "",
      alipayId: socials.alipay ? "bound" : "",
      weiboId: socials.weibo ? "bound" : "",
      qqId: socials.qq ? "bound" : "",
    };

    formData.set("avatar", submitData.avatar);
    formData.set("tags", submitData.tags);
    formData.set("nickname", submitData.nickname || "");
    formData.set("gender", String(submitData.gender));
    formData.set("position", submitData.position || "");
    formData.set("industry", submitData.industry || "");
    formData.set("bio", submitData.bio || "");
    formData.set("phone", submitData.phone || "");
    formData.set("email", submitData.email || "");
    formData.set("ageRange", submitData.ageRange || "");
    formData.set("location", submitData.location || "");
    formData.set("wechatId", submitData.wechatId);
    formData.set("alipayId", submitData.alipayId);
    formData.set("weiboId", submitData.weiboId);
    formData.set("qqId", submitData.qqId);

    // 用户 ID 会在 updateProfile 函数中从 cookies 获取

    let isSuccess = false;
    let savedExperience = 0;
    try {
      const res = await updateProfile(formData);
      console.log("updateProfile 返回:", res);
      if (res.success) {
        isSuccess = true;
        savedExperience = res.data?.experience || 0;
        console.log("保存的经验值:", savedExperience);
        toast.success(res.message);
      } else {
        console.error("保存失败原因:", res.message);
        alert(`保存失败: ${res.message}`);
        toast.error(res.message || "保存失败，请稍后重试");
      }
    } catch (error) {
      console.error("保存失败:", error);
      alert(
        `保存失败: ${error instanceof Error ? error.message : "网络请求失败"}`,
      );
      toast.error("网络请求失败，请检查网络连接");
    }

    setSaving(false);

    if (isSuccess) {
      // 直接更新本地状态，确保实时显示
      setProfile((prev: any) => ({
        ...prev,
        nickname: submitData.nickname,
        gender: submitData.gender,
        position: submitData.position,
        industry: submitData.industry,
        bio: submitData.bio,
        phone: submitData.phone,
        email: submitData.email,
      }));
      setAvatarUrl(submitData.avatar);
      setCurrentXP(savedExperience);
      setRefreshKey((prev) => prev + 1);

      // 更新 localStorage
      const stored = localStorage.getItem("zhige_user");
      let baseUser = stored ? JSON.parse(stored) : { id: currentUserId };
      const updatedUser = { ...baseUser, ...submitData, id: currentUserId };
      localStorage.setItem("zhige_user", JSON.stringify(updatedUser));

      // 触发自定义事件，通知同一标签页中的其他组件更新用户信息
      window.dispatchEvent(new Event("userLogin"));

      // 重新加载数据，确保与后端保持一致
      await loadData(true);
    }
  }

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
  // 使用useMemo缓存等级信息计算结果
  const levelInfo = React.useMemo(() => {
    return calcLevelInfo(currentXP, userRole);
  }, [currentXP, userRole]);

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

  const curLvl = levelInfo.cur;
  const nextLvl = levelInfo.next;
  // 使用useMemo缓存进度百分比计算结果
  const progressPercent = React.useMemo(() => {
    return nextLvl
      ? Math.min(
          100,
          Math.max(
            0,
            ((currentXP - curLvl.xp) / (nextLvl.xp - curLvl.xp)) * 100,
          ),
        )
      : 100;
  }, [nextLvl, currentXP, curLvl.xp]);

  // 头像放大查看弹窗
  const AvatarModal = React.memo(() => (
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
  ));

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
              手机号码 <span className="text-red-500">*</span>
            </label>
            <input
              ref={phoneInputRef}
              type="tel"
              value={phoneForm.phone}
              onChange={(e) => {
                const value = e.target.value;
                setPhoneForm((prev) => ({ ...prev, phone: value }));
                validatePhone(value);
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
                className={`h-12 flex-1 rounded-md border px-4 text-sm focus:ring-1 ${codeError ? "border-rose-500 bg-rose-50 focus:border-rose-500 focus:ring-rose-500" : "border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500"}`}
                placeholder="请输入验证码"
                disabled={!phoneForm.phone || !!phoneError}
              />
              <button
                onClick={() => sendCode("phone")}
                disabled={countdown > 0 || !phoneForm.phone || !!phoneError}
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
                className={`h-12 flex-1 rounded-md border px-4 text-sm focus:ring-1 ${codeError ? "border-rose-500 bg-rose-50 focus:border-rose-500 focus:ring-rose-500" : "border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500"}`}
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
                @{user?.username || ""}
              </p>
              <p className="text-xs text-slate-400">
                {roleMap[user?.role?.toLowerCase() as keyof typeof roleMap] ||
                  "普通用户"}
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

          {/* 账号安全 */}
          <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
              <Shield size={16} className="text-indigo-500" />
              账号安全
            </h3>
            <div className="space-y-2">
              <div
                onClick={() => !profile.phone && setShowPhoneModal(true)}
                className="flex cursor-pointer items-center justify-between rounded-lg bg-white p-3 transition-colors duration-200 hover:bg-slate-50"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-md ${profile.phone ? "bg-emerald-100 text-emerald-600" : "bg-slate-200 text-slate-400"}`}
                  >
                    <Smartphone size={14} />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-700">
                      手机号
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {profile.phone
                        ? profile.phone.replace(
                            /(\d{3})\d{4}(\d{4})/,
                            "$1****$2",
                          )
                        : "未绑定"}
                    </div>
                  </div>
                </div>
                {profile.phone ? (
                  <CheckCircle2 size={16} className="text-emerald-500" />
                ) : (
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-600">
                    去绑定
                  </span>
                )}
              </div>

              <div
                onClick={() => !profile.email && setShowEmailModal(true)}
                className="flex cursor-pointer items-center justify-between rounded-lg bg-white p-3 transition-colors duration-200 hover:bg-slate-50"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-md ${profile.email ? "bg-emerald-100 text-emerald-600" : "bg-slate-200 text-slate-400"}`}
                  >
                    <Mail size={14} />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-700">
                      邮箱
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {profile.email
                        ? profile.email.replace(/(.{2}).*(@.*)/, "$1***$2")
                        : "未绑定"}
                    </div>
                  </div>
                </div>
                {profile.email ? (
                  <CheckCircle2 size={16} className="text-emerald-500" />
                ) : (
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-600">
                    去绑定
                  </span>
                )}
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
                    距离{" "}
                    <span className="font-bold text-cyan-200">
                      LV{nextLvl.lv}
                    </span>{" "}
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

        {/* 右侧：个人信息表单 */}
        <div className="lg:col-span-8">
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
                  <label className="mb-2 flex items-center gap-1 text-xs font-medium text-slate-600">
                    昵称
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    ref={nicknameInputRef}
                    name="nickname"
                    value={profile?.nickname || ""}
                    onChange={handleInputChange}
                    className={`h-10 w-full rounded-md border bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 ${nicknameError ? "border-red-500" : "border-slate-200"}`}
                    placeholder={profile?.nickname ? "" : "请输入昵称"}
                  />
                  {nicknameError && (
                    <p className="mt-1 text-xs text-red-500">{nicknameError}</p>
                  )}
                </div>
                <div>
                  <label className="mb-2 flex items-center gap-1 text-xs font-medium text-slate-600">
                    性别
                  </label>
                  <div className="flex gap-4">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="gender"
                        value="1"
                        checked={profile?.gender === 1}
                        onChange={handleRadioChange}
                        className="h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-sm text-slate-700">男</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="gender"
                        value="2"
                        checked={profile?.gender === 2}
                        onChange={handleRadioChange}
                        className="h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-sm text-slate-700">女</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="gender"
                        value="0"
                        checked={profile?.gender === 0 || !profile?.gender}
                        onChange={handleRadioChange}
                        className="h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-sm text-slate-700">保密</span>
                    </label>
                  </div>
                </div>
                <div>
                  <label className="mb-2 flex items-center gap-1 text-xs font-medium text-slate-600">
                    年龄段
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      ref={ageRangeSelectRef}
                      name="ageRange"
                      value={profile?.ageRange || ""}
                      onChange={handleSelectChange}
                      className={`h-10 w-full cursor-pointer appearance-none rounded-md border bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 ${ageRangeError ? "border-red-500" : "border-slate-200"}`}
                    >
                      <option value="">请选择年龄段</option>
                      <option value="18-20">18-20岁</option>
                      <option value="21-30">21-30岁</option>
                      <option value="31-40">31-40岁</option>
                      <option value="41-50">41-50岁</option>
                      <option value="51-59">51-59岁</option>
                      <option value="60+">60岁及以上</option>
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      size={14}
                    />
                  </div>
                  {ageRangeError && (
                    <p className="mt-1 text-xs text-red-500">{ageRangeError}</p>
                  )}
                </div>
                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-600">
                    所属地区
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={profile?.location || ""}
                    readOnly
                    className="h-10 w-full rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 transition-all duration-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    placeholder="系统自动获取"
                  />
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
                      className="h-10 w-full cursor-pointer appearance-none rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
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
                      className="h-10 w-full cursor-pointer appearance-none rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-800 transition-all duration-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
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
                className="h-20 w-full resize-none rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 transition-all duration-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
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
                  onChange={handleTagInputChange}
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
                  资料完整度:{" "}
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
        </div>
      </div>

      {/* 弹窗 */}
      {showAvatarModal && <AvatarModal />}
      {showPhoneModal && <PhoneModal />}
      {showEmailModal && <EmailModal />}
      {showLevelModal && <LevelRulesModal />}
    </div>
  );
}
