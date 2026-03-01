"use client";

import React from 'react';
import { useRouter } from 'next/navigation';

const AgreementManagementPage: React.FC = () => {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-6 sm:p-8">
        {/* 标题 */}
        <h1 className="text-2xl font-bold text-slate-800 mb-6">协议管理</h1>

        {/* 协议列表 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 用户服务协议 */}
          <div className="border border-slate-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <h2 className="text-lg font-semibold text-slate-800 mb-2">用户服务协议</h2>
            <p className="text-slate-600 mb-4">管理用户服务协议的内容</p>
            <button
              onClick={() => router.push('/admin/agreement/edit?type=terms')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
            >
              编辑
            </button>
          </div>

          {/* 隐私政策 */}
          <div className="border border-slate-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <h2 className="text-lg font-semibold text-slate-800 mb-2">隐私政策</h2>
            <p className="text-slate-600 mb-4">管理隐私政策的内容</p>
            <button
              onClick={() => router.push('/admin/agreement/edit?type=privacy')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
            >
              编辑
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgreementManagementPage;
