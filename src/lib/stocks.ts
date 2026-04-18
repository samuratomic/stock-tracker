// 股票配置和类型定义

export interface StockConfig {
  code: string;      // 股票代码
  name: string;      // 股票名称
  market: number;    // 0=深圳, 1=上海
  secid: string;     // 东方财富secid格式
  industry: string;  // 所属行业
}

export const STOCKS: StockConfig[] = [
  { code: "300750", name: "宁德时代", market: 0, secid: "0.300750", industry: "新能源电池" },
  { code: "300014", name: "亿纬锂能", market: 0, secid: "0.300014", industry: "锂电池" },
  { code: "600115", name: "中国东航", market: 1, secid: "1.600115", industry: "航空运输" },
  { code: "601111", name: "中国国航", market: 1, secid: "1.601111", industry: "航空运输" },
  { code: "688223", name: "晶科能源", market: 1, secid: "1.688223", industry: "光伏" },
  { code: "002271", name: "东方雨虹", market: 0, secid: "0.002271", industry: "建材防水" },
];

export interface QuoteData {
  code: string;
  name: string;
  price: number;         // 最新价
  change: number;        // 涨跌额
  changePercent: number; // 涨跌幅%
  open: number;          // 今开
  high: number;          // 最高
  low: number;           // 最低
  prevClose: number;     // 昨收
  volume: number;        // 成交量(手)
  amount: number;        // 成交额(元)
  turnoverRate: number;  // 换手率%
  pe: number;            // 市盈率
  pb: number;            // 市净率
  marketCap: number;     // 总市值
  floatCap: number;      // 流通市值
  amplitude: number;     // 振幅%
  volumeRatio: number;   // 量比
  high52w: number;       // 52周最高
  low52w: number;        // 52周最低
  updateTime: string;    // 更新时间
}

export interface KLineItem {
  date: string;
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number;
  amount: number;
  amplitude: number;
  changePercent: number;
  changeAmount: number;
  turnoverRate: number;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  time: string;
  url: string;
}

export interface TechIndicators {
  ma5: number;
  ma10: number;
  ma20: number;
  ma60: number;
  macd: { dif: number; dea: number; macd: number };
  kdj: { k: number; d: number; j: number };
  rsi6: number;
  rsi12: number;
  rsi24: number;
  boll: { upper: number; mid: number; lower: number };
}

export interface TradeSignal {
  type: "buy" | "sell" | "hold";
  strength: number;   // 1-5 信号强度
  reason: string;
  indicator: string;
}

export interface TrendAnalysis {
  shortTrend: "bullish" | "bearish" | "neutral";
  midTrend: "bullish" | "bearish" | "neutral";
  action: "强烈买入" | "买入" | "持有" | "减仓" | "卖出" | "观望";
  support: number;
  resistance: number;
  stopLoss: number;
  targetPrice: number;
  signals: TradeSignal[];
  summary: string;
}

// 判断当前是否在A股交易时间
export function isMarketOpen(): boolean {
  const now = new Date();
  const hours = now.getUTCHours() + 8; // 转换为北京时间
  const minutes = now.getUTCMinutes();
  const day = now.getUTCDay();
  const adjustedHours = hours >= 24 ? hours - 24 : hours;
  const adjustedDay = hours >= 24 ? (day + 1) % 7 : day;

  // 周一到周五
  if (adjustedDay === 0 || adjustedDay === 6) return false;

  const time = adjustedHours * 100 + minutes;
  // 9:30-11:30, 13:00-15:00
  return (time >= 930 && time <= 1130) || (time >= 1300 && time <= 1500);
}

export function formatNumber(num: number): string {
  if (Math.abs(num) >= 1e8) return (num / 1e8).toFixed(2) + "亿";
  if (Math.abs(num) >= 1e4) return (num / 1e4).toFixed(2) + "万";
  return num.toFixed(2);
}

export function formatVolume(vol: number): string {
  if (vol >= 1e8) return (vol / 1e8).toFixed(2) + "亿手";
  if (vol >= 1e4) return (vol / 1e4).toFixed(2) + "万手";
  return vol.toFixed(0) + "手";
}
