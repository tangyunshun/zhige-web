import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { Toaster } from "sonner";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
// import PopupNotification from "./components/PopupNotification"; // 暂时注释，组件不存在
import { ConditionalFooter } from "@/components/ConditionalFooter";
import { SmartChatWidget } from "@/components/SmartChatWidget";
import { ConditionalLoginModal } from "@/components/ConditionalLoginModal";
import InitChecker from "./InitChecker";
export const metadata: Metadata = {
  title: {
    default: "知阁 ZhiGe",
    template: "%s | 知阁 ZhiGe",
  },
  description: "连接知识与价值",
  icons: {
    icon: "/icons/zhige.png",
    shortcut: "/icons/zhige.png",
    apple: "/icons/zhige.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} bg-slate-50 font-sans text-slate-900 antialiased`}
      >
        <InitChecker />
        <AuthProvider>
          <ThemeProvider>
            <LanguageProvider>
              {children}
              <ConditionalFooter />
              <SmartChatWidget />
              <Suspense fallback={null}>
                <ConditionalLoginModal />
              </Suspense>
              {/* <PopupNotification /> */}
            </LanguageProvider>
          </ThemeProvider>
        </AuthProvider>

        <Toaster position="top-center" richColors closeButton duration={2000} />
      </body>
    </html>
  );
}
