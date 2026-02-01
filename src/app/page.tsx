'use client'

import Link from 'next/link'
import { FileText, DollarSign, MessageSquare } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-900 text-white overflow-hidden">
      {/* 背景装饰：炫彩渐变圆球 */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/20 rounded-full filter blur-3xl"></div>
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-indigo-600/20 rounded-full filter blur-2xl"></div>
      </div>

      {/* Hero 区域 */}
      <section className="relative py-24 md:py-32 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            构建你的数字知识资产
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-10 max-w-3xl mx-auto">
            集文件管理、知识变现、垂直社区于一体的下一代平台
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/auth/register"
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full text-white font-bold hover:shadow-lg hover:shadow-blue-500/40 transition-all duration-300 transform hover:scale-105"
            >
              立即开始
            </Link>
            <Link
              href="/"
              className="px-8 py-4 border border-gray-700 rounded-full text-gray-300 hover:border-blue-500 hover:text-blue-400 hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-300"
            >
              探索社区
            </Link>
          </div>
        </div>
      </section>

      {/* 核心功能区 */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* 功能卡片 1：文件管理 */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-8 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300">
              <div className="w-16 h-16 bg-blue-900/30 rounded-full flex items-center justify-center mb-6">
                <FileText className="w-8 h-8 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-white">文件管理</h3>
              <p className="text-gray-400">
                支持多种格式文件的上传、下载、在线预览，安全存储您的数字资产
              </p>
            </div>

            {/* 功能卡片 2：知识变现 */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-8 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300">
              <div className="w-16 h-16 bg-blue-900/30 rounded-full flex items-center justify-center mb-6">
                <DollarSign className="w-8 h-8 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-white">知识变现</h3>
              <p className="text-gray-400">
                创作者可以通过出售文件、发布内容获得收益，轻松实现知识变现
              </p>
            </div>

            {/* 功能卡片 3：社区互动 */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-8 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300">
              <div className="w-16 h-16 bg-blue-900/30 rounded-full flex items-center justify-center mb-6">
                <MessageSquare className="w-8 h-8 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-white">社区互动</h3>
              <p className="text-gray-400">
                用户可以发布帖子、评论、点赞、关注，构建垂直兴趣社区
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 底部区域 */}
      <footer className="py-12 px-4 border-t border-gray-800">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-gray-500">© 2026 知阁 (ZhiGe). 保留所有权利。</p>
        </div>
      </footer>
    </div>
  )
}
