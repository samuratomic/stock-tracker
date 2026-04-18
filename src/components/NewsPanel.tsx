"use client";

import { NewsItem } from "@/lib/stocks";

interface Props {
  news: NewsItem[];
  loading: boolean;
}

export default function NewsPanel({ news, loading }: Props) {
  if (loading) {
    return (
      <div className="bg-card-dark rounded-xl border border-border-dark p-4">
        <h3 className="text-sm font-medium text-gray-300 mb-3">📰 最新资讯</h3>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-3 bg-gray-700 rounded w-3/4 mb-2" />
              <div className="h-2 bg-gray-800 rounded w-1/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card-dark rounded-xl border border-border-dark p-4">
      <h3 className="text-sm font-medium text-gray-300 mb-3">📰 最新资讯</h3>
      {news.length === 0 ? (
        <p className="text-xs text-gray-500">暂无相关资讯</p>
      ) : (
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {news.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block group"
            >
              <div className="text-xs text-gray-200 group-hover:text-blue-400 transition-colors leading-relaxed">
                {item.title}
              </div>
              <div className="flex gap-2 mt-1 text-[10px] text-gray-500">
                <span>{item.source}</span>
                <span>{item.time}</span>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
