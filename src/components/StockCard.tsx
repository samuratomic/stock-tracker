"use client";

import Link from "next/link";
import { QuoteData, formatNumber } from "@/lib/stocks";

interface StockCardProps {
  quote: QuoteData;
  secid: string;
}

export default function StockCard({ quote, secid }: StockCardProps) {
  const isUp = quote.changePercent >= 0;
  const colorClass = isUp ? "text-up" : "text-down";
  const bgClass = isUp ? "bg-up" : "bg-down";
  const code = secid.split(".")[1];

  return (
    <Link href={`/stock/${code}?secid=${secid}`}>
      <div
        className={`stock-card rounded-xl p-4 border border-border-dark ${bgClass} hover:border-gray-500 cursor-pointer`}
      >
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="text-lg font-bold text-white">{quote.name}</h3>
            <span className="text-xs text-gray-400">{quote.code}</span>
          </div>
          <div className="text-right">
            <div className={`text-2xl font-bold ${colorClass}`}>
              {quote.price.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="flex justify-between items-end">
          <div className="flex gap-3">
            <span className={`text-sm font-medium ${colorClass}`}>
              {isUp ? "+" : ""}
              {quote.change.toFixed(2)}
            </span>
            <span className={`text-sm font-medium ${colorClass}`}>
              {isUp ? "+" : ""}
              {quote.changePercent.toFixed(2)}%
            </span>
          </div>
          <div className="text-xs text-gray-400">
            成交 {formatNumber(quote.amount)}
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-3 gap-2 text-xs text-gray-400">
          <div>
            换手 <span className="text-gray-300">{quote.turnoverRate.toFixed(2)}%</span>
          </div>
          <div>
            量比 <span className="text-gray-300">{quote.volumeRatio.toFixed(2)}</span>
          </div>
          <div>
            振幅 <span className="text-gray-300">{quote.amplitude.toFixed(2)}%</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
