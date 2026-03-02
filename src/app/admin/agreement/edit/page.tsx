"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

const AgreementEditPage: React.FC = () => {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="text-center"><div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div><p className="text-slate-600">加载中...</p></div></div>}>
      <AgreementEditContent />
    </Suspense>
  );
};

const AgreementEditContent: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const type = searchParams.get('type') as 'terms' | 'privacy' || 'terms';
  const [content, setContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveMessage, setSaveMessage] = useState<string>('');

  // 从数据库获取协议内容
  useEffect(() => {
    const fetchAgreementContent = async () => {
      try {
        setIsLoading(true);
        setError('');
        const response = await fetch(`/api/agreement?type=${type}`);
        if (!response.ok) {
          throw new Error('获取协议内容失败');
        }
        const data = await response.json();
        setContent(data.content);
      } catch (err) {
        console.error('获取协议内容失败:', err);
        setError('获取协议内容失败，请稍后再试');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAgreementContent();
  }, [type]);

  // 保存协议内容
  const handleSave = async () => {
    try {
      setIsSaving(true);
      setSaveMessage('');
      setError('');

      // 从本地存储获取用户ID（实际项目中应该从登录状态或会话中获取）
      const userId = localStorage.getItem('userId');
      if (!userId) {
        throw new Error('用户未登录');
      }

      const response = await fetch(`/api/agreement?type=${type}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content, userId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '保存失败');
      }

      setSaveMessage('保存成功！');
      setTimeout(() => {
        setSaveMessage('');
      }, 3000);
    } catch (err) {
      console.error('保存协议内容失败:', err);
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
            编辑 {type === 'terms' ? '用户服务协议' : '隐私政策'}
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

        {/* 协议内容编辑区 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            协议内容
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-96 p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            placeholder="请输入协议内容..."
          />
        </div>

        {/* 保存按钮 */}
        <div className="flex justify-end">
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

export default AgreementEditPage;
