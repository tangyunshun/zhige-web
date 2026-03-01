"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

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

const HelpManagementPage: React.FC = () => {
  const router = useRouter();
  const [articles, setArticles] = useState<HelpArticle[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  // 从数据库获取帮助文章列表
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setIsLoading(true);
        setError("");
        const response = await fetch("/api/help");
        if (!response.ok) {
          throw new Error("获取帮助文章失败");
        }
        const data = await response.json();
        setArticles(data);
      } catch (err) {
        console.error("获取帮助文章失败:", err);
        setError("获取帮助文章失败，请稍后再试");
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticles();
  }, []);

  // 删除文章
  const handleDelete = async (id: number) => {
    if (!confirm("确定要删除这篇文章吗？")) {
      return;
    }

    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        throw new Error("用户未登录");
      }

      const response = await fetch(`/api/help?id=${id}&userId=${userId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("删除失败");
      }

      // 重新获取文章列表
      const updatedResponse = await fetch("/api/help");
      const updatedData = await updatedResponse.json();
      setArticles(updatedData);
    } catch (err) {
      console.error("删除文章失败:", err);
      alert("删除失败，请稍后再试");
    }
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

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-6xl rounded-2xl bg-white p-6 shadow-lg sm:p-8">
        {/* 标题和添加按钮 */}
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-800">帮助中心管理</h1>
          <button
            onClick={() => router.push("/admin/help/edit")}
            className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white transition-colors hover:bg-indigo-700"
          >
            添加文章
          </button>
        </div>

        {/* 错误信息 */}
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-4 text-red-500">
            {error}
          </div>
        )}

        {/* 文章列表 */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-100">
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600">
                  标题
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600">
                  分类
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600">
                  浏览量
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600">
                  更新时间
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {articles.map((article) => (
                <tr key={article.id} className="border-t border-slate-200">
                  <td className="px-4 py-3 text-sm text-slate-800">
                    {article.title}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {article.category}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {article.views}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {new Date(article.updatedAt).toLocaleString("zh-CN", {
                      timeZone: "Asia/Shanghai",
                    })}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          router.push(`/admin/help/edit?id=${article.id}`)
                        }
                        className="rounded bg-blue-100 px-2 py-1 font-medium text-blue-600 transition-colors hover:bg-blue-200"
                      >
                        编辑
                      </button>
                      <button
                        onClick={() => handleDelete(article.id)}
                        className="rounded bg-red-100 px-2 py-1 font-medium text-red-600 transition-colors hover:bg-red-200"
                      >
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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

export default HelpManagementPage;
