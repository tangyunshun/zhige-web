"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

const AgreementPage: React.FC = () => {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="text-center"><div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div><p className="text-slate-600">加载中...</p></div></div>}>
      <AgreementContent />
    </Suspense>
  );
};

const AgreementContent: React.FC = () => {
  const searchParams = useSearchParams();
  const initialType = searchParams.get('type') as 'terms' | 'privacy' || 'terms';
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>(initialType);
  const [agreementContent, setAgreementContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  // 从数据库获取协议内容
  useEffect(() => {
    const fetchAgreementContent = async () => {
      try {
        setIsLoading(true);
        setError('');
        const response = await fetch(`/api/agreement?type=${activeTab}`);
        if (!response.ok) {
          throw new Error('获取协议内容失败');
        }
        const data = await response.json();
        setAgreementContent(data.content);
      } catch (err) {
        console.error('获取协议内容失败:', err);
        setError('获取协议内容失败，请稍后再试');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAgreementContent();
  }, [activeTab]);

  // 渲染协议内容（将换行符转换为HTML换行）
  const renderContent = () => {
    if (isLoading) {
      return <div className="text-center py-8">加载中...</div>;
    }
    if (error) {
      return <div className="text-center py-8 text-red-500">{error}</div>;
    }

    return (
      <div className="prose max-w-none text-slate-700">
        {agreementContent.split('\n').map((paragraph, index) => (
          <p key={index} className="mb-4">{paragraph}</p>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-6 sm:p-8">
        {/* 标题 */}
        <h1 className="text-2xl font-bold text-slate-800 mb-6">
          {activeTab === 'terms' ? '用户服务协议' : '隐私政策'}
        </h1>

        {/* 标签切换 */}
        <div className="flex border-b border-slate-200 mb-6">
          <button
            onClick={() => setActiveTab('terms')}
            className={`px-4 py-2 font-medium text-sm transition-all ${activeTab === 'terms' ? 'text-indigo-600 border-b-2 border-indigo-600 font-bold' : 'text-slate-500 hover:text-indigo-600'}`}
          >
            用户服务协议
          </button>
          <button
            onClick={() => setActiveTab('privacy')}
            className={`px-4 py-2 font-medium text-sm transition-all ${activeTab === 'privacy' ? 'text-indigo-600 border-b-2 border-indigo-600 font-bold' : 'text-slate-500 hover:text-indigo-600'}`}
          >
            隐私政策
          </button>
        </div>

        {/* 协议内容 */}
        {renderContent()}

        {/* 底部按钮 */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => {
              // 直接关闭当前标签页，因为协议页面通常是在新标签页中打开的
              window.close();
              // 如果关闭失败（可能不是在新标签页中打开），尝试返回
              setTimeout(() => {
                window.history.back();
              }, 100);
            }}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
          >
            返回
          </button>
        </div>
      </div>
    </div>
  );
};

export default AgreementPage;