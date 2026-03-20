import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "图片背景移除工具",
  description: "在线移除图片背景 - 使用 AI 技术自动去除图片背景",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
        {children}
      </body>
    </html>
  );
}
