// 实时行情 API 代理
import { NextRequest, NextResponse } from "next/server";

const FIELDS =
  "f43,f44,f45,f46,f47,f48,f50,f51,f52,f55,f57,f58,f60,f116,f117,f162,f167,f168,f169,f170,f171";

export async function GET(req: NextRequest) {
  const secid = req.nextUrl.searchParams.get("secid");
  if (!secid) {
    return NextResponse.json({ error: "secid is required" }, { status: 400 });
  }

  try {
    const url = `https://push2.eastmoney.com/api/qt/stock/get?secid=${encodeURIComponent(secid)}&fields=${FIELDS}&_=${Date.now()}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Referer: "https://quote.eastmoney.com/",
      },
      next: { revalidate: 0 },
    });
    const json = await res.json();

    if (!json.data) {
      return NextResponse.json({ error: "No data" }, { status: 404 });
    }

    const d = json.data;
    const quote = {
      code: d.f57,
      name: d.f58,
      price: d.f43 / 100,
      change: d.f169 / 100,
      changePercent: d.f170 / 100,
      open: d.f46 / 100,
      high: d.f44 / 100,
      low: d.f45 / 100,
      prevClose: d.f60 / 100,
      volume: d.f47 / 100,
      amount: d.f48,
      turnoverRate: d.f168 / 100,
      pe: d.f162 / 100,
      pb: d.f167 / 100,
      marketCap: d.f116,
      floatCap: d.f117,
      amplitude: d.f171 / 100,
      volumeRatio: d.f50 / 100,
      high52w: 0,
      low52w: 0,
      updateTime: new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" }),
    };

    return NextResponse.json(quote, {
      headers: { "Cache-Control": "no-cache, no-store, must-revalidate" },
    });
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch quote" }, { status: 500 });
  }
}
