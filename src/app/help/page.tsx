"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

interface HelpArticle {
  id: number;
  title: string;
  content: string;
  category: string;
  views: number;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

const HelpCenterPage: React.FC = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <div className="text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600"></div>
            <p className="text-slate-600">加载中...</p>
          </div>
        </div>
      }
    >
      <HelpCenterContent />
    </Suspense>
  );
};

const HelpCenterContent: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get("category");
  const articleId = searchParams.get("id");

  // 重定向到 /profile/settings/help
  useEffect(() => {
    router.replace("/profile/settings/help");
  }, [router]);
  const [articles, setArticles] = useState<HelpArticle[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<HelpArticle | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [categories, setCategories] = useState<string[]>([]);
  const [user, setUser] = useState<any>(null);

  // 检查用户登录状态
  useEffect(() => {
    const storedUser = localStorage.getItem("zhige_user");
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
      } catch (e) {
        console.error("解析用户数据失败:", e);
        localStorage.removeItem("zhige_user");
      }
    }
  }, []);

  // 登录检查函数
  const handleAuthCheck = (
    action: () => void,
    unauthorizedMsg: string = "请先登录",
  ) => {
    if (!user) {
      toast.error(unauthorizedMsg, {
        description: "1秒登录，即刻畅享知阁全部特权",
      });
      // 这里可以跳转到登录页面或打开登录模态框
      window.open("/", "_blank");
      return;
    }
    action();
  };

  // 从数据库获取帮助文章列表
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setIsLoading(true);
        setError("");
        const url = selectedCategory
          ? `/api/help?category=${selectedCategory}`
          : "/api/help";
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error("获取帮助文章失败");
        }
        const data = await response.json();
        setArticles(data);

        // 提取所有分类
        const uniqueCategories = Array.from(
          new Set(data.map((article: HelpArticle) => article.category)),
        ) as string[];
        setCategories(uniqueCategories);
      } catch (err) {
        console.error("获取帮助文章失败:", err);
        setError("获取帮助文章失败，请稍后再试");
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticles();
  }, [selectedCategory]);

  // 从数据库获取单个文章
  useEffect(() => {
    const fetchArticle = async () => {
      if (!articleId) {
        setSelectedArticle(null);
        return;
      }

      try {
        setIsLoading(true);
        setError("");
        const response = await fetch(`/api/help?id=${articleId}`);
        if (!response.ok) {
          throw new Error("获取文章内容失败");
        }
        const data = await response.json();
        setSelectedArticle(data);
      } catch (err) {
        console.error("获取文章内容失败:", err);
        setError("获取文章内容失败，请稍后再试");
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticle();
  }, [articleId]);

  // 处理分类切换
  const handleCategoryChange = (category: string) => {
    if (category === selectedCategory) {
      router.push("/help");
    } else {
      router.push(`/help?category=${category}`);
    }
  };

  // 处理文章点击
  const handleArticleClick = (id: number) => {
    router.push(`/help?id=${id}`);
  };

  // 处理返回列表
  const handleBackToList = () => {
    router.push(
      selectedCategory ? `/help?category=${selectedCategory}` : "/help",
    );
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600"></div>
          <p className="text-slate-600">加载中...</p>
        </div>
      </div>
    );
  }

  // 显示文章详情
  if (selectedArticle) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
        <div className="mx-auto max-w-4xl rounded-2xl bg-white p-6 shadow-lg sm:p-8">
          {/* 标题和返回按钮 */}
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-2xl font-bold text-slate-800">
              {selectedArticle.title}
            </h1>
            <button
              onClick={handleBackToList}
              className="rounded-md bg-slate-200 px-4 py-2 font-medium text-slate-700 transition-colors hover:bg-slate-300"
            >
              返回列表
            </button>
          </div>

          {/* 文章信息 */}
          <div className="mb-6 flex items-center gap-4 text-sm text-slate-500">
            <span>分类：{selectedArticle.category}</span>
            <span>浏览量：{selectedArticle.views}</span>
            <span>
              更新时间：
              {new Date(selectedArticle.updatedAt).toLocaleString("zh-CN", {
                timeZone: "Asia/Shanghai",
              })}
            </span>
          </div>

          {/* 文章内容 */}
          <div className="prose max-w-none text-slate-700">
            {selectedArticle.content.split("\n").map((paragraph, index) => (
              <p key={index} className="mb-4">
                {paragraph}
              </p>
            ))}
          </div>

          {/* 底部操作 */}
          <div className="mt-8 flex items-center justify-between">
            <button
              onClick={handleBackToList}
              className="rounded-md bg-indigo-600 px-6 py-2 font-medium text-white transition-colors hover:bg-indigo-700"
            >
              返回列表
            </button>
            <div className="flex gap-4">
              {/* 点赞功能 */}
              <button
                onClick={() =>
                  handleAuthCheck(
                    () => toast.success("点赞成功！"),
                    "登录后才能点赞",
                  )
                }
                className="flex items-center gap-1 rounded-md bg-slate-100 px-4 py-2 font-medium text-slate-700 transition-colors hover:bg-slate-200"
              >
                👍 点赞
              </button>
              {/* 评论功能 */}
              <button
                onClick={() =>
                  handleAuthCheck(
                    () => toast.success("评论功能即将上线"),
                    "登录后才能评论",
                  )
                }
                className="flex items-center gap-1 rounded-md bg-slate-100 px-4 py-2 font-medium text-slate-700 transition-colors hover:bg-slate-200"
              >
                💬 评论
              </button>
              {/* 分享功能 */}
              <button
                onClick={() =>
                  handleAuthCheck(
                    () => toast.success("分享成功！"),
                    "登录后才能分享",
                  )
                }
                className="flex items-center gap-1 rounded-md bg-slate-100 px-4 py-2 font-medium text-slate-700 transition-colors hover:bg-slate-200"
              >
                📤 分享
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 显示文章列表
  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-6xl rounded-2xl bg-white p-6 shadow-lg sm:p-8">
        {/* 标题 */}
        <h1 className="mb-6 text-2xl font-bold text-slate-800">帮助中心</h1>

        {/* 错误信息 */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-500">
            {error}
          </div>
        )}

        {/* 分类筛选 */}
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            onClick={() => handleCategoryChange("")}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${!selectedCategory ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
          >
            全部
          </button>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => handleCategoryChange(category)}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${selectedCategory === category ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* 文章列表 */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {articles.map((article) => (
            <div
              key={article.id}
              onClick={() => handleArticleClick(article.id)}
              className="cursor-pointer rounded-md border border-slate-200 p-6 transition-shadow hover:shadow-md"
            >
              <h2 className="mb-2 text-lg font-semibold text-slate-800">
                {article.title}
              </h2>
              <div className="mb-4 flex items-center gap-4 text-sm text-slate-500">
                <span>{article.category}</span>
                <span>{article.views} 浏览</span>
                <span>
                  {new Date(article.updatedAt).toLocaleDateString("zh-CN", {
                    timeZone: "Asia/Shanghai",
                  })}
                </span>
              </div>
              <p className="line-clamp-3 text-slate-600">
                {article.content.substring(0, 150)}...
              </p>
            </div>
          ))}
        </div>

        {/* 无文章提示 */}
        {articles.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-slate-500">暂无帮助文章</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HelpCenterPage;
