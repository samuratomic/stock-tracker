"use client";

import { useEffect, useRef } from "react";
import * as echarts from "echarts/core";
import { CandlestickChart, BarChart, LineChart } from "echarts/charts";
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
  VisualMapComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { KLineItem } from "@/lib/stocks";
import { calcMA, calcMACD, calcKDJ, calcBOLL } from "@/lib/indicators";

echarts.use([
  CandlestickChart,
  BarChart,
  LineChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
  VisualMapComponent,
  CanvasRenderer,
]);

interface KLineChartProps {
  klines: KLineItem[];
  name: string;
}

export default function KLineChart({ klines, name }: KLineChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current || klines.length === 0) return;

    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, "dark");
    }
    const chart = chartInstance.current;

    const dates = klines.map((k) => k.date);
    const ohlc = klines.map((k) => [k.open, k.close, k.low, k.high]);
    const volumes = klines.map((k) => k.volume);
    const closes = klines.map((k) => k.close);
    const highs = klines.map((k) => k.high);
    const lows = klines.map((k) => k.low);

    const ma5 = calcMA(closes, 5);
    const ma10 = calcMA(closes, 10);
    const ma20 = calcMA(closes, 20);
    const macdResult = calcMACD(closes);
    const kdjResult = calcKDJ(highs, lows, closes);
    const bollResult = calcBOLL(closes);

    const option: echarts.EChartsCoreOption = {
      backgroundColor: "transparent",
      animation: false,
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "cross" },
        backgroundColor: "rgba(26,29,46,0.95)",
        borderColor: "#3a3d4e",
        textStyle: { color: "#e2e8f0", fontSize: 11 },
      },
      legend: {
        data: ["MA5", "MA10", "MA20", "Upper", "Mid", "Lower"],
        top: 0,
        textStyle: { color: "#9ca3af", fontSize: 10 },
        itemWidth: 12,
        itemHeight: 2,
      },
      grid: [
        { left: "8%", right: "3%", top: "8%", height: "38%" },
        { left: "8%", right: "3%", top: "50%", height: "12%" },
        { left: "8%", right: "3%", top: "66%", height: "12%" },
        { left: "8%", right: "3%", top: "82%", height: "12%" },
      ],
      xAxis: [
        { type: "category", data: dates, gridIndex: 0, axisLabel: { show: false }, axisLine: { lineStyle: { color: "#2a2d3e" } } },
        { type: "category", data: dates, gridIndex: 1, axisLabel: { show: false }, axisLine: { lineStyle: { color: "#2a2d3e" } } },
        { type: "category", data: dates, gridIndex: 2, axisLabel: { show: false }, axisLine: { lineStyle: { color: "#2a2d3e" } } },
        { type: "category", data: dates, gridIndex: 3, axisLabel: { fontSize: 10, color: "#6b7280" }, axisLine: { lineStyle: { color: "#2a2d3e" } } },
      ],
      yAxis: [
        { scale: true, gridIndex: 0, splitLine: { lineStyle: { color: "#1e2133" } }, axisLabel: { fontSize: 10, color: "#6b7280" } },
        { scale: true, gridIndex: 1, splitLine: { show: false }, axisLabel: { show: false } },
        { scale: true, gridIndex: 2, splitLine: { lineStyle: { color: "#1e2133" } }, axisLabel: { fontSize: 10, color: "#6b7280" } },
        { scale: true, gridIndex: 3, splitLine: { lineStyle: { color: "#1e2133" } }, axisLabel: { fontSize: 10, color: "#6b7280" } },
      ],
      dataZoom: [
        { type: "inside", xAxisIndex: [0, 1, 2, 3], start: 60, end: 100 },
        {
          type: "slider", xAxisIndex: [0, 1, 2, 3], bottom: 0, height: 15, start: 60, end: 100,
          borderColor: "transparent", backgroundColor: "#1a1d2e",
          fillerColor: "rgba(100,116,245,0.15)",
          handleStyle: { color: "#6474f5" },
          textStyle: { fontSize: 9, color: "#6b7280" },
        },
      ],
      series: [
        {
          name: "KLine",
          type: "candlestick",
          data: ohlc,
          xAxisIndex: 0,
          yAxisIndex: 0,
          itemStyle: {
            color: "#ef4444",
            color0: "#22c55e",
            borderColor: "#ef4444",
            borderColor0: "#22c55e",
          },
        },
        { name: "MA5", type: "line", data: ma5, xAxisIndex: 0, yAxisIndex: 0, lineStyle: { width: 1 }, symbol: "none", itemStyle: { color: "#f59e0b" } },
        { name: "MA10", type: "line", data: ma10, xAxisIndex: 0, yAxisIndex: 0, lineStyle: { width: 1 }, symbol: "none", itemStyle: { color: "#3b82f6" } },
        { name: "MA20", type: "line", data: ma20, xAxisIndex: 0, yAxisIndex: 0, lineStyle: { width: 1 }, symbol: "none", itemStyle: { color: "#a855f7" } },
        { name: "Upper", type: "line", data: bollResult.upper, xAxisIndex: 0, yAxisIndex: 0, lineStyle: { width: 1, type: "dashed" }, symbol: "none", itemStyle: { color: "#6b7280" } },
        { name: "Mid", type: "line", data: bollResult.mid, xAxisIndex: 0, yAxisIndex: 0, lineStyle: { width: 1, type: "dashed" }, symbol: "none", itemStyle: { color: "#9ca3af" } },
        { name: "Lower", type: "line", data: bollResult.lower, xAxisIndex: 0, yAxisIndex: 0, lineStyle: { width: 1, type: "dashed" }, symbol: "none", itemStyle: { color: "#6b7280" } },
        {
          name: "Volume",
          type: "bar",
          data: volumes.map((v, i) => ({
            value: v,
            itemStyle: {
              color: i > 0 && closes[i] >= closes[i - 1]
                ? "rgba(239,68,68,0.6)"
                : "rgba(34,197,94,0.6)",
            },
          })),
          xAxisIndex: 1,
          yAxisIndex: 1,
        },
        {
          name: "MACD",
          type: "bar",
          data: macdResult.macd.map((v) => ({
            value: +v.toFixed(3),
            itemStyle: { color: v >= 0 ? "rgba(239,68,68,0.6)" : "rgba(34,197,94,0.6)" },
          })),
          xAxisIndex: 2,
          yAxisIndex: 2,
        },
        { name: "DIF", type: "line", data: macdResult.dif.map((v) => +v.toFixed(3)), xAxisIndex: 2, yAxisIndex: 2, lineStyle: { width: 1 }, symbol: "none", itemStyle: { color: "#3b82f6" } },
        { name: "DEA", type: "line", data: macdResult.dea.map((v) => +v.toFixed(3)), xAxisIndex: 2, yAxisIndex: 2, lineStyle: { width: 1 }, symbol: "none", itemStyle: { color: "#f59e0b" } },
        { name: "K", type: "line", data: kdjResult.k.map((v) => +v.toFixed(2)), xAxisIndex: 3, yAxisIndex: 3, lineStyle: { width: 1 }, symbol: "none", itemStyle: { color: "#3b82f6" } },
        { name: "D", type: "line", data: kdjResult.d.map((v) => +v.toFixed(2)), xAxisIndex: 3, yAxisIndex: 3, lineStyle: { width: 1 }, symbol: "none", itemStyle: { color: "#f59e0b" } },
        { name: "J", type: "line", data: kdjResult.j.map((v) => +v.toFixed(2)), xAxisIndex: 3, yAxisIndex: 3, lineStyle: { width: 1 }, symbol: "none", itemStyle: { color: "#a855f7" } },
      ],
    };

    chart.setOption(option);

    const handleResize = () => chart.resize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [klines, name]);

  useEffect(() => {
    return () => {
      chartInstance.current?.dispose();
    };
  }, []);

  return (
    <div className="bg-card-dark rounded-xl border border-border-dark p-3">
      <h3 className="text-sm font-medium text-gray-300 mb-2">
        K-Line / MACD / KDJ / BOLL
      </h3>
      <div ref={chartRef} style={{ width: "100%", height: "500px" }} />
    </div>
  );
}
