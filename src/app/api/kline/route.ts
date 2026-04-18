// K线数据 API 代理
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const secid = req.nextUrl.searchParams.get("secid");
  const limit = req.nextUrl.searchParams.get("limit") || "120";
  const klt = req.nextUrl.searchParams.get("klt") || "101"; // 101=日线, 102=周线

  if (!secid) {
    return NextResponse.json({ error: "secid is required" }, { status: 400 });
  }

  try {
    const url =
      `https://push2his.eastmoney.com/api/qt/stock/kline/get` +
      `?secid=${encodeURIComponent(secid)}` +
      `&klt=${klt}&fqt=1&lmt=${limit}&end=20500101` +
      `&fields1=f1,f2,f3,f4,f5,f6` +
      `&fields2=f51,f52,f53,f54,f55,f56,f57,f58,f59,f60,f61` +
      `&_=${Date.now()}`;

    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Referer: "https://quote.eastmoney.com/",
      },
      next: { revalidate: 0 },
    });
    const json = await res.json();

    if (!json.data || !json.data.klines) {
      return NextResponse.json({ error: "No kline data" }, { status: 404 });
    }

    const klines = json.data.klines.map((line: string) => {
      const parts = line.split(",");
      return {
        date: parts[0],
        open: parseFloat(parts[1]),
        close: parseFloat(parts[2]),
        high: parseFloat(parts[3]),
        low: parseFloat(parts[4]),
        volume: parseFloat(parts[5]),
        amount: parseFloat(parts[6]),
        amplitude: parseFloat(parts[7]),
        changePercent: parseFloat(parts[8]),
        changeAmount: parseFloat(parts[9]),
        turnoverRate: parseFloat(parts[10]),
      };
    });

    return NextResponse.json(
      { code: json.data.code, name: json.data.name, klines },
      { headers: { "Cache-Control": "public, max-age=60" } }
    );
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch kline" }, { status: 500 });
  }
}
