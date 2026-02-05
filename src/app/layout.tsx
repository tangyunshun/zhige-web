import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: "知阁 ZhiGe",
  description: "连接知识与价值",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="font-sans antialiased bg-slate-50 text-slate-900">
        {children}
        
        {/* 👇 修改了这里：添加 duration={2000} (2秒自动消失) */}
        {/* duration={2000} 表示 2000毫秒(2秒)后自动消失，不用点关闭 */}
      <Toaster 
      position="top-center" richColors closeButton duration={2000}
      />
      </body>
    </html>
  );
}