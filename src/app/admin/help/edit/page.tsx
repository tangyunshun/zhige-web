"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

const HelpEditPage: React.FC = () => {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="text-center"><div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div><p className="text-slate-600">加载中...</p></div></div>}>
      <HelpEditContent />
    </Suspense>
  );
};

const HelpEditContent: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveMessage, setSaveMessage] = useState<string>('');

  // 分类选项
  const categories = [
    '账户管理',
    '资源上传',
    '资源下载',
    '悬赏求助',
    '积分获取',
    '其他问题'
  ];

  // 从数据库获取文章内容（编辑模式）
  useEffect(() => {
    const fetchArticle = async () => {
      if (!id) {
        // 新增模式
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError('');
        const response = await fetch(`/api/help?id=${id}`);
        if (!response.ok) {
          throw new Error('获取文章内容失败');
        }
        const data = await response.json();
        setTitle(data.title);
        setContent(data.content);
        setCategory(data.category);
      } catch (err) {
        console.error('获取文章内容失败:', err);
        setError('获取文章内容失败，请稍后再试');
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticle();
  }, [id]);

  // 保存文章
  const handleSave = async () => {
    try {
      setIsSaving(true);
      setSaveMessage('');
      setError('');

      if (!title || !content || !category) {
        throw new Error('标题、内容和分类不能为空');
      }

      // 从本地存储获取用户ID（实际项目中应该从登录状态或会话中获取）
      const userId = localStorage.getItem('userId');
      if (!userId) {
        throw new Error('用户未登录');
      }

      const url = id ? `/api/help?id=${id}` : '/api/help';
      const method = id ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, content, category, userId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '保存失败');
      }

      setSaveMessage('保存成功！');
      setTimeout(() => {
        router.push('/admin/help');
      }, 1500);
    } catch (err) {
      console.error('保存文章失败:', err);
      setError((err as Error).message || '保存失败，请稍后再试');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-6 sm:p-8">
        {/* 标题 */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-slate-800">
            {id ? '编辑帮助文章' : '添加帮助文章'}
          </h1>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-medium transition-colors"
          >
            返回
          </button>
        </div>

        {/* 错误信息 */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-500 rounded-lg">
            {error}
          </div>
        )}

        {/* 保存成功信息 */}
        {saveMessage && (
          <div className="mb-4 p-4 bg-green-50 text-green-500 rounded-lg">
            {saveMessage}
          </div>
        )}

        {/* 文章编辑区 */}
        <div className="space-y-6">
          {/* 标题 */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              标题
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              placeholder="请输入文章标题"
            />
          </div>

          {/* 分类 */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              分类
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            >
              <option value="">请选择分类</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* 内容 */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              内容
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full h-96 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              placeholder="请输入文章内容..."
            />
          </div>
        </div>

        {/* 保存按钮 */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:bg-indigo-400 disabled:cursor-not-allowed"
          >
            {isSaving ? '保存中...' : '保存'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelpEditPage;
