"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  QuoteData,
  KLineItem,
  NewsItem,
  TechIndicators,
  TrendAnalysis,
  STOCKS,
  formatNumber,
  formatVolume,
  isMarketOpen,
} from "@/lib/stocks";
import { getLatestIndicators } from "@/lib/indicators";
import { analyzeTrend } from "@/lib/signals";
import KLineChart from "@/components/KLineChart";
import TechIndicatorsPanel from "@/components/TechIndicators";
import SignalPanel from "@/components/SignalPanel";
import NewsPanel from "@/components/NewsPanel";

export default function StockDetailPage({ params }: { params: { code: string } }) {
  const searchParams = useSearchParams();
  const secid = searchParams.get("secid") || "";
  const code = params.code;
  const stockConfig = STOCKS.find((s) => s.code === code);

  const [quote, setQuote] = useState<QuoteData | null>(null);
  const [klines, setKlines] = useState<KLineItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [indicators, setIndicators] = useState<TechIndicators | null>(null);
  const [analysis, setAnalysis] = useState<TrendAnalysis | null>(null);
  const [newsLoading, setNewsLoading] = useState(true);

  // 获取实时行情
  const fetchQuote = useCallback(async () => {
    if (!secid) return;
    try {
      const res = await fetch(`/api/quote?secid=${secid}`);
      if (res.ok) {
        const data = await res.json();
        setQuote(data);
      }
    } catch (e) {
      console.error("获取行情失败:", e);
    }
  }, [secid]);

  // 获取K线
  const fetchKlines = useCallback(async () => {
    if (!secid) return;
    try {
      const res = await fetch(`/api/kline?secid=${secid}&limit=120`);
      if (res.ok) {
        const data = await res.json();
        setKlines(data.klines || []);
      }
    } catch (e) {
      console.error("获取K线失败:", e);
    }
  }, [secid]);

  // 获取新闻
  const fetchNews = useCallback(async () => {
    if (!stockConfig) return;
    setNewsLoading(true);
    try {
      const res = await fetch(
        `/api/news?keyword=${encodeURIComponent(stockConfig.name)}&code=${code}`
      );
      if (res.ok) {
        const data = await res.json();
        setNews(data.news || []);
      }
    } catch (e) {
      console.error("获取新闻失败:", e);
    } finally {
      setNewsLoading(false);
    }
  }, [stockConfig, code]);

  // 初始加载
  useEffect(() => {
    fetchQuote();
    fetchKlines();
    fetchNews();
  }, [fetchQuote, fetchKlines, fetchNews]);

  // 自动刷新行情
  useEffect(() => {
    const interval = setInterval(fetchQuote, isMarketOpen() ? 15000 : 60000);
    return () => clearInterval(interval);
  }, [fetchQuote]);

  // 计算指标
  useEffect(() => {
    if (klines.length >= 60) {
      const ind = getLatestIndicators(klines);
      setIndicators(ind);
      if (ind) {
        const result = analyzeTrend(klines, ind);
        setAnalysis(result);
      }
    }
  }, [klines]);

  if (!stockConfig) {
    return (
      <div className="min-h-screen bg-bg-dark flex items-center justify-center">
        <p className="text-gray-400">未找到该股票</p>
      </div>
    );
  }

  const isUp = quote && quote.changePercent >= 0;

  return (
    <div className="min-h-screen bg-bg-dark">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 bg-bg-dark/95 backdrop-blur-sm border-b border-border-dark">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/"
            className="text-gray-400 hover:text-white transition-colors text-sm"
          >
            ← 返回
          </Link>
          <div className="flex-1">
            <h1 className="text-base font-bold text-white">
              {stockConfig.name}
              <span className="text-xs text-gray-400 font-normal ml-2">
                {stockConfig.code}
              </span>
            </h1>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/10 text-blue-400">
            {stockConfig.industry}
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-4 pb-20 space-y-4">
        {/* 行情概览 */}
        {quote && (
          <div
            className={`rounded-xl p-4 border border-border-dark ${
              isUp ? "bg-up" : "bg-down"
            }`}
          >
            <div className="flex items-end justify-between mb-3">
              <div>
                <div className={`text-3xl font-bold ${isUp ? "text-up" : "text-down"}`}>
                  {quote.price.toFixed(2)}
                </div>
                <div className="flex gap-3 mt-1">
                  <span className={`text-sm ${isUp ? "text-up" : "text-down"}`}>
                    {isUp ? "+" : ""}
                    {quote.change.toFixed(2)}
                  </span>
                  <span className={`text-sm ${isUp ? "text-up" : "text-down"}`}>
                    {isUp ? "+" : ""}
                    {quote.changePercent.toFixed(2)}%
                  </span>
                </div>
              </div>
              <div className="text-right text-xs text-gray-400">
                <div>{quote.updateTime}</div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 text-xs">
              <div>
                <span className="text-gray-500">今开</span>
                <div className="text-gray-200">{quote.open.toFixed(2)}</div>
              </div>
              <div>
                <span className="text-gray-500">最高</span>
                <div className="text-up">{quote.high.toFixed(2)}</div>
              </div>
              <div>
                <span className="text-gray-500">最低</span>
                <div className="text-down">{quote.low.toFixed(2)}</div>
              </div>
              <div>
                <span className="text-gray-500">昨收</span>
                <div className="text-gray-200">{quote.prevClose.toFixed(2)}</div>
              </div>
              <div>
                <span className="text-gray-500">成交量</span>
                <div className="text-gray-200">{formatVolume(quote.volume)}</div>
              </div>
              <div>
                <span className="text-gray-500">成交额</span>
                <div className="text-gray-200">{formatNumber(quote.amount)}</div>
              </div>
              <div>
                <span className="text-gray-500">换手率</span>
                <div className="text-gray-200">{quote.turnoverRate.toFixed(2)}%</div>
              </div>
              <div>
                <span className="text-gray-500">量比</span>
                <div className="text-gray-200">{quote.volumeRatio.toFixed(2)}</div>
              </div>
              <div>
                <span className="text-gray-500">振幅</span>
                <div className="text-gray-200">{quote.amplitude.toFixed(2)}%</div>
              </div>
              <div>
                <span className="text-gray-500">市盈率</span>
                <div className="text-gray-200">{quote.pe.toFixed(2)}</div>
              </div>
              <div>
                <span className="text-gray-500">市净率</span>
                <div className="text-gray-200">{quote.pb.toFixed(2)}</div>
              </div>
              <div>
                <span className="text-gray-500">总市值</span>
                <div className="text-gray-200">{formatNumber(quote.marketCap)}</div>
              </div>
            </div>
          </div>
        )}

        {/* K线图 */}
        {klines.length > 0 && (
          <KLineChart klines={klines} name={stockConfig.name} />
        )}

        {/* 交易信号 */}
        {analysis && <SignalPanel analysis={analysis} />}

        {/* 技术指标面板 */}
        {indicators && quote && (
          <TechIndicatorsPanel indicators={indicators} price={quote.price} />
        )}

        {/* 新闻资讯 */}
        <NewsPanel news={news} loading={newsLoading} />

        {/* 底部 */}
        <div className="text-center text-[10px] text-gray-600 py-4">
          <p>数据来源：东方财富 · 技术分析由算法自动生成</p>
          <p>仅供参考，不构成投资建议</p>
        </div>
      </main>
    </div>
  );
}
