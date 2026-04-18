"use client";

import { isMarketOpen } from "@/lib/stocks";

export default function Header() {
  const marketOpen = isMarketOpen();

  return (
    <header className="sticky top-0 z-50 bg-bg-dark/95 backdrop-blur-sm border-b border-border-dark">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            📊 A股追踪
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span
            className={`inline-block w-2 h-2 rounded-full ${
              marketOpen ? "bg-green-400 pulse-dot" : "bg-gray-500"
            }`}
          />
          <span className={marketOpen ? "text-green-400" : "text-gray-400"}>
            {marketOpen ? "交易中" : "已收盘"}
          </span>
        </div>
      </div>
    </header>
  );
}
