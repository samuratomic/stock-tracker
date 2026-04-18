"use client";

import { TrendAnalysis, TradeSignal } from "@/lib/stocks";

interface Props {
  analysis: TrendAnalysis;
}

function SignalTag({ signal }: { signal: TradeSignal }) {
  const cls =
    signal.type === "buy"
      ? "signal-buy"
      : signal.type === "sell"
        ? "signal-sell"
        : "signal-hold";
  const label =
    signal.type === "buy" ? "买" : signal.type === "sell" ? "卖" : "持";

  return (
    <div className={`${cls} rounded-lg px-3 py-2`}>
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-[10px] font-bold px-1 py-0.5 rounded bg-white/10">
          {label}
        </span>
        <span className="text-xs font-medium">{signal.indicator}</span>
        <span className="text-[10px] opacity-60 ml-auto">
          {"★".repeat(signal.strength)}{"☆".repeat(5 - signal.strength)}
        </span>
      </div>
      <p className="text-[11px] opacity-80 leading-relaxed">{signal.reason}</p>
    </div>
  );
}

function TrendBadge({ trend, label }: { trend: string; label: string }) {
  const color =
    trend === "bullish"
      ? "text-up bg-up"
      : trend === "bearish"
        ? "text-down bg-down"
        : "text-yellow-400 bg-yellow-400/10";
  const text =
    trend === "bullish" ? "看涨" : trend === "bearish" ? "看跌" : "震荡";
  return (
    <div className={`${color} rounded-lg px-3 py-1.5 text-center`}>
      <div className="text-[10px] opacity-60">{label}</div>
      <div className="text-sm font-bold">{text}</div>
    </div>
  );
}

export default function SignalPanel({ analysis }: Props) {
  const actionColor =
    analysis.action === "强烈买入" || analysis.action === "买入"
      ? "text-up"
      : analysis.action === "卖出" || analysis.action === "减仓"
        ? "text-down"
        : "text-yellow-400";

  const buySignals = analysis.signals.filter((s) => s.type === "buy");
  const sellSignals = analysis.signals.filter((s) => s.type === "sell");

  return (
    <div className="bg-card-dark rounded-xl border border-border-dark p-4">
      <h3 className="text-sm font-medium text-gray-300 mb-3">🎯 交易信号 · 操作建议</h3>

      {/* 趋势概览 */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <TrendBadge trend={analysis.shortTrend} label="短期趋势" />
        <TrendBadge trend={analysis.midTrend} label="中期趋势" />
        <div className="bg-card-dark border border-border-dark rounded-lg px-3 py-1.5 text-center">
          <div className="text-[10px] text-gray-500">操作建议</div>
          <div className={`text-sm font-bold ${actionColor}`}>{analysis.action}</div>
        </div>
      </div>

      {/* 关键价位 */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-green-500/5 border border-green-500/10 rounded-lg p-2.5">
          <div className="text-[10px] text-gray-500">支撑位</div>
          <div className="text-sm font-bold text-down">{analysis.support.toFixed(2)}</div>
        </div>
        <div className="bg-red-500/5 border border-red-500/10 rounded-lg p-2.5">
          <div className="text-[10px] text-gray-500">阻力位</div>
          <div className="text-sm font-bold text-up">{analysis.resistance.toFixed(2)}</div>
        </div>
        <div className="bg-green-500/5 border border-green-500/10 rounded-lg p-2.5">
          <div className="text-[10px] text-gray-500">建议止损</div>
          <div className="text-sm font-bold text-down">{analysis.stopLoss.toFixed(2)}</div>
        </div>
        <div className="bg-red-500/5 border border-red-500/10 rounded-lg p-2.5">
          <div className="text-[10px] text-gray-500">目标价位</div>
          <div className="text-sm font-bold text-up">{analysis.targetPrice.toFixed(2)}</div>
        </div>
      </div>

      {/* 综合分析 */}
      <div className="bg-blue-500/5 border border-blue-500/10 rounded-lg p-3 mb-4">
        <div className="text-xs text-blue-400 font-medium mb-1">💡 综合分析</div>
        <p className="text-xs text-gray-300 leading-relaxed">{analysis.summary}</p>
      </div>

      {/* 信号列表 */}
      {buySignals.length > 0 && (
        <div className="mb-3">
          <div className="text-[10px] text-gray-500 font-medium mb-2">
            买入信号 ({buySignals.length})
          </div>
          <div className="space-y-2">
            {buySignals.map((s, i) => (
              <SignalTag key={i} signal={s} />
            ))}
          </div>
        </div>
      )}

      {sellSignals.length > 0 && (
        <div>
          <div className="text-[10px] text-gray-500 font-medium mb-2">
            卖出信号 ({sellSignals.length})
          </div>
          <div className="space-y-2">
            {sellSignals.map((s, i) => (
              <SignalTag key={i} signal={s} />
            ))}
          </div>
        </div>
      )}

      {/* 免责声明 */}
      <div className="mt-4 pt-3 border-t border-border-dark">
        <p className="text-[10px] text-gray-600 leading-relaxed">
          ⚠️ 以上分析仅基于技术指标自动生成，不构成投资建议。投资有风险，入市需谨慎。
        </p>
      </div>
    </div>
  );
}
