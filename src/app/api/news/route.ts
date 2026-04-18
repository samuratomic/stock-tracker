// 新闻资讯 API 代理
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const keyword = req.nextUrl.searchParams.get("keyword");
  const code = req.nextUrl.searchParams.get("code");

  if (!keyword && !code) {
    return NextResponse.json({ error: "keyword or code is required" }, { status: 400 });
  }

  try {
    // 使用东方财富股吧API获取个股资讯
    const gubaUrl =
      `https://searchapi.eastmoney.com/busiApi/` +
      `searchapi/search/quickSearch?keyword=${encodeURIComponent(keyword || code || "")}&_=${Date.now()}`;

    const res = await fetch(gubaUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Referer: "https://so.eastmoney.com/",
      },
      next: { revalidate: 300 },
    });
    const json = await res.json();

    let news: Array<{ id: string; title: string; source: string; time: string; url: string }> = [];

    // 解析资讯结果
    if (json.Data && Array.isArray(json.Data)) {
      for (const group of json.Data) {
        if (group.Type === "cmsArticleWebOld" && Array.isArray(group.ResultList)) {
          news = group.ResultList.slice(0, 15).map(
            (item: { ArticleId?: string; Title?: string; MediaName?: string; ShowTime?: string }, i: number) => ({
              id: item.ArticleId || String(i),
              title: (item.Title || "").replace(/<[^>]+>/g, ""),
              source: item.MediaName || "东方财富",
              time: item.ShowTime || "",
              url: `https://finance.eastmoney.com/a/${item.ArticleId}.html`,
            })
          );
        }
      }
    }

    // 如果快速搜索没结果，尝试股吧接口
    if (news.length === 0 && code) {
      const gubaListUrl =
        `https://guba.eastmoney.com/interface/GetData?param=` +
        encodeURIComponent(
          JSON.stringify({
            p: 1,
            ps: 15,
            columns: "post_id,post_title,post_guba,post_publish_time,post_display_time,nick_name",
            sort: "post_publish_time",
            sort_type: 1,
            guba_code: code,
            guba_type: 0,
          })
        );

      try {
        const gubaRes = await fetch(gubaListUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            Referer: `https://guba.eastmoney.com/list,${code}.html`,
          },
          next: { revalidate: 300 },
        });
        const gubaJson = await gubaRes.json();

        if (gubaJson.re && Array.isArray(gubaJson.re)) {
          news = gubaJson.re.slice(0, 15).map(
            (item: { post_id?: string; post_title?: string; nick_name?: string; post_publish_time?: string }) => ({
              id: item.post_id || "",
              title: item.post_title || "",
              source: item.nick_name || "股吧",
              time: item.post_publish_time || "",
              url: `https://guba.eastmoney.com/news,${code},${item.post_id}.html`,
            })
          );
        }
      } catch {
        // 股吧接口失败则忽略
      }
    }

    return NextResponse.json({ news }, { headers: { "Cache-Control": "public, max-age=300" } });
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch news" }, { status: 500 });
  }
}
