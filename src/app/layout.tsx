import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "A股追踪 - 实时行情与交易信号",
  description: "追踪宁德时代、亿纬锂能、中国东航、中国国航、晶科能源、东方雨虹的实时行情、技术指标和交易建议",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0f1118",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-bg-dark">
        {children}
      </body>
    </html>
  );
}
