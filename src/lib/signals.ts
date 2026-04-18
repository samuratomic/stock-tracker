// 交易信号生成和趋势分析
import { KLineItem, TechIndicators, TradeSignal, TrendAnalysis } from "./stocks";
import { calcMACD, calcKDJ, calcRSI, calcBOLL, calcMA } from "./indicators";

// 生成交易信号
function generateSignals(klines: KLineItem[], ind: TechIndicators): TradeSignal[] {
  const signals: TradeSignal[] = [];
  const closes = klines.map((k) => k.close);
  const highs = klines.map((k) => k.high);
  const lows = klines.map((k) => k.low);
  const last = closes.length - 1;

  // 1. MA金叉/死叉信号
  const ma5 = calcMA(closes, 5);
  const ma10 = calcMA(closes, 10);
  if (last >= 1) {
    const prevDiff = ma5[last - 1] - ma10[last - 1];
    const currDiff = ma5[last] - ma10[last];
    if (prevDiff <= 0 && currDiff > 0) {
      signals.push({
        type: "buy",
        strength: 3,
        reason: "MA5上穿MA10形成金叉，短期趋势转多",
        indicator: "MA金叉",
      });
    } else if (prevDiff >= 0 && currDiff < 0) {
      signals.push({
        type: "sell",
        strength: 3,
        reason: "MA5下穿MA10形成死叉，短期趋势转空",
        indicator: "MA死叉",
      });
    }
  }

  // 2. MA20多空判断
  if (closes[last] > ind.ma20) {
    signals.push({
      type: "buy",
      strength: 2,
      reason: "股价在20日均线之上，中期趋势偏多",
      indicator: "MA20支撑",
    });
  } else {
    signals.push({
      type: "sell",
      strength: 2,
      reason: "股价在20日均线之下，中期趋势偏空",
      indicator: "MA20压力",
    });
  }

  // 3. MACD信号
  const macdData = calcMACD(closes);
  if (last >= 1) {
    const prevDif = macdData.dif[last - 1] - macdData.dea[last - 1];
    const currDif = macdData.dif[last] - macdData.dea[last];
    if (prevDif <= 0 && currDif > 0) {
      signals.push({
        type: "buy",
        strength: 4,
        reason: "MACD金叉，DIF上穿DEA，动能转强",
        indicator: "MACD金叉",
      });
    } else if (prevDif >= 0 && currDif < 0) {
      signals.push({
        type: "sell",
        strength: 4,
        reason: "MACD死叉，DIF下穿DEA，动能减弱",
        indicator: "MACD死叉",
      });
    }
  }

  // MACD柱状体方向
  if (ind.macd.macd > 0) {
    signals.push({
      type: "buy",
      strength: 1,
      reason: "MACD红柱，多头动能占优",
      indicator: "MACD红柱",
    });
  } else {
    signals.push({
      type: "sell",
      strength: 1,
      reason: "MACD绿柱，空头动能占优",
      indicator: "MACD绿柱",
    });
  }

  // 4. KDJ信号
  const kdjData = calcKDJ(highs, lows, closes);
  if (last >= 1) {
    const prevKD = kdjData.k[last - 1] - kdjData.d[last - 1];
    const currKD = kdjData.k[last] - kdjData.d[last];
    if (prevKD <= 0 && currKD > 0 && kdjData.k[last] < 30) {
      signals.push({
        type: "buy",
        strength: 4,
        reason: "KDJ低位金叉(K值<30)，超卖反弹信号强烈",
        indicator: "KDJ低位金叉",
      });
    } else if (prevKD <= 0 && currKD > 0) {
      signals.push({
        type: "buy",
        strength: 2,
        reason: "KDJ金叉，短期向上动能增强",
        indicator: "KDJ金叉",
      });
    } else if (prevKD >= 0 && currKD < 0 && kdjData.k[last] > 80) {
      signals.push({
        type: "sell",
        strength: 4,
        reason: "KDJ高位死叉(K值>80)，超买回调风险大",
        indicator: "KDJ高位死叉",
      });
    } else if (prevKD >= 0 && currKD < 0) {
      signals.push({
        type: "sell",
        strength: 2,
        reason: "KDJ死叉，短期向下压力增大",
        indicator: "KDJ死叉",
      });
    }
  }

  // J值超买超卖
  if (ind.kdj.j > 100) {
    signals.push({
      type: "sell",
      strength: 3,
      reason: `KDJ J值=${ind.kdj.j.toFixed(1)}，严重超买，注意回调风险`,
      indicator: "KDJ超买",
    });
  } else if (ind.kdj.j < 0) {
    signals.push({
      type: "buy",
      strength: 3,
      reason: `KDJ J值=${ind.kdj.j.toFixed(1)}，严重超卖，关注反弹机会`,
      indicator: "KDJ超卖",
    });
  }

  // 5. RSI信号
  if (ind.rsi6 > 80) {
    signals.push({
      type: "sell",
      strength: 3,
      reason: `RSI6=${ind.rsi6.toFixed(1)}，进入超买区域，短期回调概率大`,
      indicator: "RSI超买",
    });
  } else if (ind.rsi6 < 20) {
    signals.push({
      type: "buy",
      strength: 3,
      reason: `RSI6=${ind.rsi6.toFixed(1)}，进入超卖区域，短期反弹概率大`,
      indicator: "RSI超卖",
    });
  }

  // 6. 布林带信号
  const price = closes[last];
  const bollWidth = ind.boll.upper - ind.boll.lower;
  if (price >= ind.boll.upper) {
    signals.push({
      type: "sell",
      strength: 3,
      reason: "股价触及布林带上轨，注意回调压力",
      indicator: "BOLL上轨压力",
    });
  } else if (price <= ind.boll.lower) {
    signals.push({
      type: "buy",
      strength: 3,
      reason: "股价触及布林带下轨，关注支撑反弹",
      indicator: "BOLL下轨支撑",
    });
  }

  // 7. 成交量异动
  if (klines.length >= 6) {
    const recentVols = klines.slice(-6, -1).map((k) => k.volume);
    const avgVol = recentVols.reduce((a, b) => a + b, 0) / recentVols.length;
    const todayVol = klines[last].volume;
    if (todayVol > avgVol * 2) {
      const volType = closes[last] > closes[last - 1] ? "buy" : "sell";
      signals.push({
        type: volType as "buy" | "sell",
        strength: 3,
        reason:
          volType === "buy"
            ? "放量上涨，量价配合良好，多头强势"
            : "放量下跌，抛压沉重，注意风险",
        indicator: "成交量异动",
      });
    }
  }

  return signals;
}

// 综合趋势分析
export function analyzeTrend(klines: KLineItem[], ind: TechIndicators): TrendAnalysis {
  const closes = klines.map((k) => k.close);
  const highs = klines.map((k) => k.high);
  const lows = klines.map((k) => k.low);
  const price = closes[closes.length - 1];

  // 短期趋势
  let shortTrend: "bullish" | "bearish" | "neutral" = "neutral";
  if (ind.ma5 > ind.ma10 && price > ind.ma5) shortTrend = "bullish";
  else if (ind.ma5 < ind.ma10 && price < ind.ma5) shortTrend = "bearish";

  // 中期趋势
  let midTrend: "bullish" | "bearish" | "neutral" = "neutral";
  if (ind.ma20 > ind.ma60 && price > ind.ma20) midTrend = "bullish";
  else if (ind.ma20 < ind.ma60 && price < ind.ma20) midTrend = "bearish";

  // 计算支撑位和阻力位
  const recent20Lows = lows.slice(-20);
  const recent20Highs = highs.slice(-20);
  const support = Math.min(
    ind.ma20,
    ind.boll.lower,
    Math.min(...recent20Lows)
  );
  const resistance = Math.max(
    ind.ma20,
    ind.boll.upper,
    Math.max(...recent20Highs)
  );

  // 止损位：最近低点的2%下方
  const recentLow = Math.min(...lows.slice(-10));
  const stopLoss = +(recentLow * 0.98).toFixed(2);

  // 目标价：基于阻力位
  const targetPrice = +(resistance * 1.02).toFixed(2);

  // 生成信号
  const signals = generateSignals(klines, ind);

  // 计算综合评分
  let score = 0;
  signals.forEach((s) => {
    if (s.type === "buy") score += s.strength;
    else if (s.type === "sell") score -= s.strength;
  });

  // 根据评分给出操作建议
  let action: TrendAnalysis["action"];
  if (score >= 8) action = "强烈买入";
  else if (score >= 4) action = "买入";
  else if (score >= -3) action = "持有";
  else if (score >= -6) action = "减仓";
  else if (score < -6) action = "卖出";
  else action = "观望";

  // 生成总结
  const trendText = {
    bullish: "看涨",
    bearish: "看跌",
    neutral: "震荡",
  };

  const buySignals = signals.filter((s) => s.type === "buy");
  const sellSignals = signals.filter((s) => s.type === "sell");

  let summary = `【趋势判断】短期${trendText[shortTrend]}，中期${trendText[midTrend]}。`;
  summary += `综合评分 ${score > 0 ? "+" : ""}${score}。`;

  if (action === "强烈买入" || action === "买入") {
    summary += `当前${buySignals.length}个买入信号，建议${action}。`;
    summary += `目标价 ${targetPrice}元，止损价 ${stopLoss}元。`;
    if (shortTrend === "bullish" && midTrend === "bullish") {
      summary += "短中期趋势共振向上，可适当加大仓位。";
    } else {
      summary += "建议轻仓试探，等待趋势明确后再加仓。";
    }
  } else if (action === "持有" || action === "观望") {
    summary += `多空信号交织（${buySignals.length}买${sellSignals.length}卖），建议${action}观望。`;
    summary += `关注支撑 ${support.toFixed(2)}元，阻力 ${resistance.toFixed(2)}元。`;
  } else {
    summary += `当前${sellSignals.length}个卖出信号，建议${action}。`;
    summary += `下方支撑 ${support.toFixed(2)}元，跌破需止损。`;
    if (shortTrend === "bearish" && midTrend === "bearish") {
      summary += "短中期趋势共振下行，建议控制仓位规避风险。";
    }
  }

  // 波段建议
  if (price < ind.boll.lower * 1.02 && (ind.rsi6 < 30 || ind.kdj.j < 10)) {
    summary += "【波段机会】股价接近布林下轨+超卖，可考虑波段低吸。";
  } else if (price > ind.boll.upper * 0.98 && (ind.rsi6 > 70 || ind.kdj.j > 90)) {
    summary += "【波段提示】股价接近布林上轨+超买，可考虑波段高抛。";
  }

  return {
    shortTrend,
    midTrend,
    action,
    support: +support.toFixed(2),
    resistance: +resistance.toFixed(2),
    stopLoss,
    targetPrice,
    signals,
    summary,
  };
}
