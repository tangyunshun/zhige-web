"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

type Language = "zh-CN" | "zh-TW" | "en-US" | "ja-JP" | "ko-KR";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isReady: boolean;
}

// 默认上下文值
const defaultContext: LanguageContextType = {
  language: "zh-CN",
  setLanguage: () => {},
  t: (key: string) => key,
  isReady: false,
};

const LanguageContext = createContext<LanguageContextType>(defaultContext);

const STORAGE_KEY = "zhige_language";

// 翻译内容
const translations: Record<Language, Record<string, string>> = {
  "zh-CN": {
    // 导航
    "nav.home": "首页",
    "nav.dashboard": "数据仪表",
    "nav.library": "灵感文库",
    "nav.community": "互动社区",
    "nav.forum": "版块广场",
    "nav.bounty": "悬赏大厅",
    "nav.vip": "会员",
    "nav.upload": "共享知识",
    "nav.postBounty": "发布悬赏",

    // 通用
    "common.login": "登录",
    "common.register": "注册",
    "common.logout": "退出登录",
    "common.search": "搜索",
    "common.loading": "加载中...",
    "common.save": "保存",
    "common.cancel": "取消",
    "common.confirm": "确认",
    "common.delete": "删除",
    "common.edit": "编辑",
    "common.back": "返回",
    "common.more": "更多",
    "common.all": "全部",

    // 首页
    "home.title": "全网干货 · 一搜即得 · 一键拆解",
    "home.subtitle": "连接知识与价值",
    "home.searchPlaceholder": "搜索资源、帖子、用户...",
    "home.hotResources": "热门资源",
    "home.latestPosts": "最新帖子",
    "home.viewAll": "查看全部",

    // 设置
    "settings.title": "设置",
    "settings.profile": "个人资料",
    "settings.account": "账号安全",
    "settings.notifications": "通知设置",
    "settings.privacy": "隐私设置",
    "settings.theme": "主题设置",
    "settings.language": "语言设置",
    "settings.help": "帮助与反馈",

    // 主题
    "theme.light": "浅色模式",
    "theme.dark": "深色模式",
    "theme.system": "跟随系统",
    "theme.lightDesc": "明亮的界面，适合日间使用",
    "theme.darkDesc": "暗色界面，适合夜间使用",
    "theme.systemDesc": "自动跟随系统主题设置",
    "theme.accentColor": "强调色",

    // 语言
    "language.select": "选择语言",
    "language.zhCN": "简体中文",
    "language.zhTW": "繁體中文",
    "language.enUS": "English",
    "language.jaJP": "日本語",
    "language.koKR": "한국어",
  },
  "zh-TW": {
    "nav.home": "首頁",
    "nav.dashboard": "數據儀表",
    "nav.library": "靈感文庫",
    "nav.community": "互動社區",
    "nav.forum": "版塊廣場",
    "nav.bounty": "懸賞大廳",
    "nav.vip": "會員",
    "nav.upload": "共享知識",
    "nav.postBounty": "發布懸賞",
    "common.login": "登錄",
    "common.register": "註冊",
    "common.logout": "退出登錄",
    "common.search": "搜索",
    "common.loading": "加載中...",
    "common.save": "保存",
    "common.cancel": "取消",
    "common.confirm": "確認",
    "common.delete": "刪除",
    "common.edit": "編輯",
    "common.back": "返回",
    "common.more": "更多",
    "common.all": "全部",
    "home.title": "全網乾貨 · 一搜即得 · 一鍵拆解",
    "home.subtitle": "連接知識與價值",
    "home.searchPlaceholder": "搜索資源、帖子、用戶...",
    "home.hotResources": "熱門資源",
    "home.latestPosts": "最新帖子",
    "home.viewAll": "查看全部",
    "settings.title": "設置",
    "settings.profile": "個人資料",
    "settings.account": "賬號安全",
    "settings.notifications": "通知設置",
    "settings.privacy": "隱私設置",
    "settings.theme": "主題設置",
    "settings.language": "語言設置",
    "settings.help": "幫助與反饋",
    "theme.light": "淺色模式",
    "theme.dark": "深色模式",
    "theme.system": "跟隨系統",
    "theme.lightDesc": "明亮的界面，適合日間使用",
    "theme.darkDesc": "暗色界面，適合夜間使用",
    "theme.systemDesc": "自動跟隨系統主題設置",
    "theme.accentColor": "強調色",
    "language.select": "選擇語言",
    "language.zhCN": "简体中文",
    "language.zhTW": "繁體中文",
    "language.enUS": "English",
    "language.jaJP": "日本語",
    "language.koKR": "한국어",
  },
  "en-US": {
    "nav.home": "Home",
    "nav.dashboard": "Dashboard",
    "nav.library": "Library",
    "nav.community": "Community",
    "nav.forum": "Forum",
    "nav.bounty": "Bounty",
    "nav.vip": "VIP",
    "nav.upload": "Share Knowledge",
    "nav.postBounty": "Post Bounty",
    "common.login": "Login",
    "common.register": "Register",
    "common.logout": "Logout",
    "common.search": "Search",
    "common.loading": "Loading...",
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.confirm": "Confirm",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.back": "Back",
    "common.more": "More",
    "common.all": "All",
    "home.title": "Search · Discover · Learn",
    "home.subtitle": "Connect Knowledge with Value",
    "home.searchPlaceholder": "Search resources, posts, users...",
    "home.hotResources": "Hot Resources",
    "home.latestPosts": "Latest Posts",
    "home.viewAll": "View All",
    "settings.title": "Settings",
    "settings.profile": "Profile",
    "settings.account": "Account Security",
    "settings.notifications": "Notifications",
    "settings.privacy": "Privacy",
    "settings.theme": "Theme",
    "settings.language": "Language",
    "settings.help": "Help & Feedback",
    "theme.light": "Light Mode",
    "theme.dark": "Dark Mode",
    "theme.system": "System",
    "theme.lightDesc": "Bright interface for daytime use",
    "theme.darkDesc": "Dark interface for nighttime use",
    "theme.systemDesc": "Follow system theme settings",
    "theme.accentColor": "Accent Color",
    "language.select": "Select Language",
    "language.zhCN": "简体中文",
    "language.zhTW": "繁體中文",
    "language.enUS": "English",
    "language.jaJP": "日本語",
    "language.koKR": "한국어",
  },
  "ja-JP": {
    "nav.home": "ホーム",
    "nav.dashboard": "ダッシュボード",
    "nav.library": "ライブラリ",
    "nav.community": "コミュニティ",
    "nav.forum": "フォーラム",
    "nav.bounty": "懸賞",
    "nav.vip": "会員",
    "nav.upload": "知識を共有",
    "nav.postBounty": "懸賞を投稿",
    "common.login": "ログイン",
    "common.register": "登録",
    "common.logout": "ログアウト",
    "common.search": "検索",
    "common.loading": "読み込み中...",
    "common.save": "保存",
    "common.cancel": "キャンセル",
    "common.confirm": "確認",
    "common.delete": "削除",
    "common.edit": "編集",
    "common.back": "戻る",
    "common.more": "もっと",
    "common.all": "すべて",
    "home.title": "検索 · 発見 · 学習",
    "home.subtitle": "知識と価値をつなぐ",
    "home.searchPlaceholder": "リソース、投稿、ユーザーを検索...",
    "home.hotResources": "人気リソース",
    "home.latestPosts": "最新投稿",
    "home.viewAll": "すべて表示",
    "settings.title": "設定",
    "settings.profile": "プロフィール",
    "settings.account": "アカウントセキュリティ",
    "settings.notifications": "通知設定",
    "settings.privacy": "プライバシー",
    "settings.theme": "テーマ",
    "settings.language": "言語",
    "settings.help": "ヘルプとフィードバック",
    "theme.light": "ライトモード",
    "theme.dark": "ダークモード",
    "theme.system": "システム",
    "theme.lightDesc": "昼間の使用に適した明るいインターフェース",
    "theme.darkDesc": "夜間の使用に適した暗いインターフェース",
    "theme.systemDesc": "システムのテーマ設定に従う",
    "theme.accentColor": "アクセントカラー",
    "language.select": "言語を選択",
    "language.zhCN": "简体中文",
    "language.zhTW": "繁體中文",
    "language.enUS": "English",
    "language.jaJP": "日本語",
    "language.koKR": "한국어",
  },
  "ko-KR": {
    "nav.home": "홈",
    "nav.dashboard": "대시보드",
    "nav.library": "라이브러리",
    "nav.community": "커뮤니티",
    "nav.forum": "포럼",
    "nav.bounty": "현상금",
    "nav.vip": "회원",
    "nav.upload": "지식 공유",
    "nav.postBounty": "현상금 게시",
    "common.login": "로그인",
    "common.register": "회원가입",
    "common.logout": "로그아웃",
    "common.search": "검색",
    "common.loading": "로딩 중...",
    "common.save": "저장",
    "common.cancel": "취소",
    "common.confirm": "확인",
    "common.delete": "삭제",
    "common.edit": "편집",
    "common.back": "뒤로",
    "common.more": "더보기",
    "common.all": "전체",
    "home.title": "검색 · 발견 · 학습",
    "home.subtitle": "지식과 가치를 연결하다",
    "home.searchPlaceholder": "리소스, 게시물, 사용자 검색...",
    "home.hotResources": "인기 리소스",
    "home.latestPosts": "최신 게시물",
    "home.viewAll": "전체보기",
    "settings.title": "설정",
    "settings.profile": "프로필",
    "settings.account": "계정 보안",
    "settings.notifications": "알림 설정",
    "settings.privacy": "개인정보",
    "settings.theme": "테마",
    "settings.language": "언어",
    "settings.help": "도움말 및 피드백",
    "theme.light": "라이트 모드",
    "theme.dark": "다크 모드",
    "theme.system": "시스템",
    "theme.lightDesc": "주간 사용에 적합한 밝은 인터페이스",
    "theme.darkDesc": "야간 사용에 적합한 어두운 인터페이스",
    "theme.systemDesc": "시스템 테마 설정 따르기",
    "theme.accentColor": "강조색",
    "language.select": "언어 선택",
    "language.zhCN": "简体中文",
    "language.zhTW": "繁體中文",
    "language.enUS": "English",
    "language.jaJP": "日本語",
    "language.koKR": "한국어",
  },
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("zh-CN");
  const [isReady, setIsReady] = useState(false);

  // 初始化时从 localStorage 读取
  useEffect(() => {
    try {
      const storedLang = localStorage.getItem(STORAGE_KEY) as Language | null;
      if (storedLang && translations[storedLang]) {
        setLanguageState(storedLang);
        document.documentElement.lang = storedLang;
      }
    } catch (e) {
      console.error("Failed to load language from localStorage:", e);
    }
    setIsReady(true);
  }, []);

  const setLanguage = useCallback((newLang: Language) => {
    setLanguageState(newLang);
    try {
      localStorage.setItem(STORAGE_KEY, newLang);
      document.documentElement.lang = newLang;
    } catch (e) {
      console.error("Failed to save language to localStorage:", e);
    }
  }, []);

  // 翻译函数
  const t = useCallback(
    (key: string): string => {
      return translations[language]?.[key] || key;
    },
    [language],
  );

  const value = {
    language,
    setLanguage,
    t,
    isReady,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  return context;
}
