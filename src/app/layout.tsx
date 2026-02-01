import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/components/auth/AuthProvider'
import Navbar from '@/components/Navbar'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '知阁 - 综合性知识平台',
  description: '集个人/组织数字文件管理、有偿知识分享、垂直兴趣讨论于一体的综合性知识平台',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" className="dark">
      <body className={inter.className}>
        <AuthProvider>
          <Navbar />
          <main className="pt-16"> {/* 添加 padding-top 为导航栏留出空间 */}
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  )
}