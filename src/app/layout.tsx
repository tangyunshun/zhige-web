import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";

export const metadata: Metadata = {
  title: "知阁 ZhiGe",
  description: "连接知识与价值",
  icons: {
    icon: "/icons/zhige.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} bg-slate-50 font-sans text-slate-900 antialiased`}
      >
        {children}

        <Toaster position="top-center" richColors closeButton duration={2000} />
      </body>
    </html>
  );
}
