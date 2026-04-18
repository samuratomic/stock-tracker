"use client";

import { TechIndicators } from "@/lib/stocks";

interface Props {
  indicators: TechIndicators;
  price: number;
}

function IndicatorRow({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-white/5 last:border-0">
      <span className="text-xs text-gray-400">{label}</span>
      <span className={`text-xs font-mono font-medium ${color || "text-gray-200"}`}>
        {value}
      </span>
    </div>
  );
}

function getKDJStatus(k: number): { text: string; color: string } {
  if (k > 80) return { text: "超买", color: "text-up" };
  if (k < 20) return { text: "超卖", color: "text-down" };
  return { text: "正常", color: "text-gray-300" };
}

function getRSIStatus(rsi: number): { text: string; color: string } {
  if (rsi > 70) return { text: "超买", color: "text-up" };
  if (rsi < 30) return { text: "超卖", color: "text-down" };
  return { text: "正常", color: "text-gray-300" };
}

export default function TechIndicatorsPanel({ indicators: ind, price }: Props) {
  const kdjStatus = getKDJStatus(ind.kdj.k);
  const rsiStatus = getRSIStatus(ind.rsi6);
  const macdTrend = ind.macd.macd > 0 ? "多头" : "空头";
  const macdColor = ind.macd.macd > 0 ? "text-up" : "text-down";

  // MA多头排列判断
  const maBullish = ind.ma5 > ind.ma10 && ind.ma10 > ind.ma20;
  const maBearish = ind.ma5 < ind.ma10 && ind.ma10 < ind.ma20;
  const maStatus = maBullish ? "多头排列" : maBearish ? "空头排列" : "交叉缠绕";
  const maColor = maBullish ? "text-up" : maBearish ? "text-down" : "text-yellow-400";

  // BOLL位置
  const bollRange = ind.boll.upper - ind.boll.lower;
  const bollPos = bollRange > 0 ? ((price - ind.boll.lower) / bollRange * 100).toFixed(0) : "50";

  return (
    <div className="bg-card-dark rounded-xl border border-border-dark p-4">
      <h3 className="text-sm font-medium text-gray-300 mb-3">📊 技术指标</h3>

      <div className="grid grid-cols-2 gap-4">
        {/* 均线系统 */}
        <div className="space-y-0.5">
          <div className="text-xs text-gray-500 font-medium mb-1">均线系统</div>
          <IndicatorRow label="MA5" value={ind.ma5.toFixed(2)} />
          <IndicatorRow label="MA10" value={ind.ma10.toFixed(2)} />
          <IndicatorRow label="MA20" value={ind.ma20.toFixed(2)} />
          <IndicatorRow label="MA60" value={ind.ma60.toFixed(2)} />
          <IndicatorRow label="排列" value={maStatus} color={maColor} />
        </div>

        {/* MACD */}
        <div className="space-y-0.5">
          <div className="text-xs text-gray-500 font-medium mb-1">MACD</div>
          <IndicatorRow label="DIF" value={ind.macd.dif.toFixed(3)} />
          <IndicatorRow label="DEA" value={ind.macd.dea.toFixed(3)} />
          <IndicatorRow
            label="MACD"
            value={ind.macd.macd.toFixed(3)}
            color={macdColor}
          />
          <IndicatorRow label="趋势" value={macdTrend} color={macdColor} />
        </div>

        {/* KDJ */}
        <div className="space-y-0.5">
          <div className="text-xs text-gray-500 font-medium mb-1">KDJ</div>
          <IndicatorRow label="K" value={ind.kdj.k.toFixed(2)} />
          <IndicatorRow label="D" value={ind.kdj.d.toFixed(2)} />
          <IndicatorRow label="J" value={ind.kdj.j.toFixed(2)} />
          <IndicatorRow label="状态" value={kdjStatus.text} color={kdjStatus.color} />
        </div>

        {/* RSI */}
        <div className="space-y-0.5">
          <div className="text-xs text-gray-500 font-medium mb-1">RSI</div>
          <IndicatorRow label="RSI6" value={ind.rsi6.toFixed(2)} />
          <IndicatorRow label="RSI12" value={ind.rsi12.toFixed(2)} />
          <IndicatorRow label="RSI24" value={ind.rsi24.toFixed(2)} />
          <IndicatorRow label="状态" value={rsiStatus.text} color={rsiStatus.color} />
        </div>

        {/* BOLL */}
        <div className="col-span-2 space-y-0.5">
          <div className="text-xs text-gray-500 font-medium mb-1">布林带 BOLL</div>
          <div className="grid grid-cols-3 gap-2">
            <IndicatorRow label="上轨" value={ind.boll.upper.toFixed(2)} />
            <IndicatorRow label="中轨" value={ind.boll.mid.toFixed(2)} />
            <IndicatorRow label="下轨" value={ind.boll.lower.toFixed(2)} />
          </div>
          {/* BOLL位置条 */}
          <div className="mt-2">
            <div className="flex justify-between text-[10px] text-gray-500 mb-1">
              <span>下轨</span>
              <span>当前位置 {bollPos}%</span>
              <span>上轨</span>
            </div>
            <div className="h-1.5 bg-gray-700 rounded-full relative">
              <div
                className="absolute top-0 h-full bg-gradient-to-r from-green-500 via-yellow-400 to-red-500 rounded-full opacity-40"
                style={{ width: "100%" }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-white rounded-full shadow-lg"
                style={{ left: `calc(${Math.min(100, Math.max(0, +bollPos))}% - 5px)` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
