"use client";

import { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";
import StockCard from "@/components/StockCard";
import { STOCKS, QuoteData, isMarketOpen } from "@/lib/stocks";

export default function HomePage() {
  const [quotes, setQuotes] = useState<Record<string, QuoteData>>({});
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState("");

  const fetchQuotes = useCallback(async () => {
    try {
      const results = await Promise.allSettled(
        STOCKS.map(async (stock) => {
          const res = await fetch(`/api/quote?secid=${stock.secid}`);
          if (!res.ok) throw new Error("Failed");
          const data = await res.json();
          return { secid: stock.secid, data };
        })
      );

      const newQuotes: Record<string, QuoteData> = {};
      results.forEach((result) => {
        if (result.status === "fulfilled") {
          newQuotes[result.value.secid] = result.value.data;
        }
      });

      if (Object.keys(newQuotes).length > 0) {
        setQuotes((prev) => ({ ...prev, ...newQuotes }));
        setLastUpdate(
          new Date().toLocaleTimeString("zh-CN", { timeZone: "Asia/Shanghai" })
        );
      }
    } catch (e) {
      console.error("获取行情失败:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuotes();

    // 交易时间内15秒刷新，非交易时间60秒刷新
    const interval = setInterval(() => {
      fetchQuotes();
    }, isMarketOpen() ? 15000 : 60000);

    return () => clearInterval(interval);
  }, [fetchQuotes]);

  // 计算总体涨跌
  const quoteValues = Object.values(quotes);
  const avgChange =
    quoteValues.length > 0
      ? quoteValues.reduce((sum, q) => sum + q.changePercent, 0) / quoteValues.length
      : 0;

  return (
    <div className="min-h-screen bg-bg-dark">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-4 pb-20">
        {/* 总览 */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">我的自选股</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              共 {STOCKS.length} 只 · 平均涨幅{" "}
              <span className={avgChange >= 0 ? "text-up" : "text-down"}>
                {avgChange >= 0 ? "+" : ""}
                {avgChange.toFixed(2)}%
              </span>
            </p>
          </div>
          <div className="text-right">
            {lastUpdate && (
              <p className="text-[10px] text-gray-500">
                更新于 {lastUpdate}
              </p>
            )}
            <button
              onClick={() => {
                setLoading(true);
                fetchQuotes();
              }}
              className="text-xs text-blue-400 hover:text-blue-300 mt-0.5"
            >
              刷新 ↻
            </button>
          </div>
        </div>

        {/* 股票卡片列表 */}
        {loading && Object.keys(quotes).length === 0 ? (
          <div className="space-y-3">
            {STOCKS.map((stock) => (
              <div
                key={stock.code}
                className="bg-card-dark rounded-xl p-4 border border-border-dark animate-pulse"
              >
                <div className="flex justify-between mb-3">
                  <div>
                    <div className="h-5 bg-gray-700 rounded w-20 mb-2" />
                    <div className="h-3 bg-gray-800 rounded w-16" />
                  </div>
                  <div className="h-7 bg-gray-700 rounded w-20" />
                </div>
                <div className="h-3 bg-gray-800 rounded w-full mt-3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {STOCKS.map((stock) => {
              const quote = quotes[stock.secid];
              if (!quote) return null;
              return (
                <StockCard
                  key={stock.code}
                  quote={quote}
                  secid={stock.secid}
                />
              );
            })}
          </div>
        )}

        {/* 底部信息 */}
        <div className="mt-8 text-center text-[10px] text-gray-600 space-y-1">
          <p>数据来源：东方财富 · 仅供参考，不构成投资建议</p>
          <p>交易时间自动刷新(15秒) · 非交易时间60秒刷新</p>
        </div>
      </main>
    </div>
  );
}
