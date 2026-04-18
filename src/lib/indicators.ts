// 技术指标计算模块
import { KLineItem, TechIndicators } from "./stocks";

// 计算简单移动平均线
function sma(data: number[], period: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(NaN);
    } else {
      let sum = 0;
      for (let j = i - period + 1; j <= i; j++) sum += data[j];
      result.push(sum / period);
    }
  }
  return result;
}

// 计算指数移动平均线
function ema(data: number[], period: number): number[] {
  const result: number[] = [];
  const k = 2 / (period + 1);
  for (let i = 0; i < data.length; i++) {
    if (i === 0) {
      result.push(data[i]);
    } else {
      result.push(data[i] * k + result[i - 1] * (1 - k));
    }
  }
  return result;
}

// 计算MACD
export function calcMACD(closes: number[], short = 12, long = 26, signal = 9) {
  const emaShort = ema(closes, short);
  const emaLong = ema(closes, long);
  const dif: number[] = emaShort.map((v, i) => v - emaLong[i]);
  const dea = ema(dif, signal);
  const macd = dif.map((v, i) => (v - dea[i]) * 2);
  return { dif, dea, macd };
}

// 计算KDJ
export function calcKDJ(
  highs: number[],
  lows: number[],
  closes: number[],
  period = 9,
  kPeriod = 3,
  dPeriod = 3
) {
  const rsv: number[] = [];
  const k: number[] = [];
  const d: number[] = [];
  const j: number[] = [];

  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1) {
      rsv.push(50);
      k.push(50);
      d.push(50);
      j.push(50);
    } else {
      let highest = -Infinity;
      let lowest = Infinity;
      for (let n = i - period + 1; n <= i; n++) {
        if (highs[n] > highest) highest = highs[n];
        if (lows[n] < lowest) lowest = lows[n];
      }
      const range = highest - lowest;
      const currentRsv = range === 0 ? 50 : ((closes[i] - lowest) / range) * 100;
      rsv.push(currentRsv);

      const prevK = i > 0 ? k[i - 1] : 50;
      const prevD = i > 0 ? d[i - 1] : 50;
      const currentK = (2 / kPeriod) * currentRsv + ((kPeriod - 2) / kPeriod) * prevK;
      const currentD = (2 / dPeriod) * currentK + ((dPeriod - 2) / dPeriod) * prevD;
      const currentJ = 3 * currentK - 2 * currentD;
      k.push(currentK);
      d.push(currentD);
      j.push(currentJ);
    }
  }
  return { k, d, j };
}

// 计算RSI
export function calcRSI(closes: number[], period: number): number[] {
  const result: number[] = [NaN];
  const gains: number[] = [];
  const losses: number[] = [];

  for (let i = 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    gains.push(diff > 0 ? diff : 0);
    losses.push(diff < 0 ? -diff : 0);
  }

  for (let i = 0; i < gains.length; i++) {
    if (i < period - 1) {
      result.push(NaN);
    } else if (i === period - 1) {
      let avgGain = 0;
      let avgLoss = 0;
      for (let j = i - period + 1; j <= i; j++) {
        avgGain += gains[j];
        avgLoss += losses[j];
      }
      avgGain /= period;
      avgLoss /= period;
      result.push(avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss));
    } else {
      const prevRSI = result[result.length - 1];
      if (isNaN(prevRSI)) {
        result.push(NaN);
        continue;
      }
      // 使用平滑方法
      let avgGain = 0;
      let avgLoss = 0;
      for (let j = i - period + 1; j <= i; j++) {
        avgGain += gains[j];
        avgLoss += losses[j];
      }
      avgGain /= period;
      avgLoss /= period;
      result.push(avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss));
    }
  }
  return result;
}

// 计算布林带
export function calcBOLL(closes: number[], period = 20, multiplier = 2) {
  const mid = sma(closes, period);
  const upper: number[] = [];
  const lower: number[] = [];

  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1) {
      upper.push(NaN);
      lower.push(NaN);
    } else {
      let sumSq = 0;
      for (let j = i - period + 1; j <= i; j++) {
        sumSq += Math.pow(closes[j] - mid[i], 2);
      }
      const std = Math.sqrt(sumSq / period);
      upper.push(mid[i] + multiplier * std);
      lower.push(mid[i] - multiplier * std);
    }
  }
  return { upper, mid, lower };
}

// 计算MA序列
export function calcMA(closes: number[], period: number): number[] {
  return sma(closes, period);
}

// 汇总最新一期的所有技术指标
export function getLatestIndicators(klines: KLineItem[]): TechIndicators | null {
  if (klines.length < 60) return null;

  const closes = klines.map((k) => k.close);
  const highs = klines.map((k) => k.high);
  const lows = klines.map((k) => k.low);

  const ma5Arr = calcMA(closes, 5);
  const ma10Arr = calcMA(closes, 10);
  const ma20Arr = calcMA(closes, 20);
  const ma60Arr = calcMA(closes, 60);
  const macdData = calcMACD(closes);
  const kdjData = calcKDJ(highs, lows, closes);
  const rsi6Arr = calcRSI(closes, 6);
  const rsi12Arr = calcRSI(closes, 12);
  const rsi24Arr = calcRSI(closes, 24);
  const bollData = calcBOLL(closes);

  const last = closes.length - 1;
  return {
    ma5: ma5Arr[last],
    ma10: ma10Arr[last],
    ma20: ma20Arr[last],
    ma60: ma60Arr[last],
    macd: {
      dif: macdData.dif[last],
      dea: macdData.dea[last],
      macd: macdData.macd[last],
    },
    kdj: {
      k: kdjData.k[last],
      d: kdjData.d[last],
      j: kdjData.j[last],
    },
    rsi6: rsi6Arr[last],
    rsi12: rsi12Arr[last],
    rsi24: rsi24Arr[last],
    boll: {
      upper: bollData.upper[last],
      mid: bollData.mid[last],
      lower: bollData.lower[last],
    },
  };
}
