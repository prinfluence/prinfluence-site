// Runs automatically after every successful Netlify deploy.
// Tells Bing (and other IndexNow search engines) about pages updated in the last 3 days,
// so new blog posts get found within hours instead of days.
const SITE = "https://www.prinfluence.com";
const KEY = "e0aa5f64d79e888ceca81efa0f0db05f";

exports.handler = async () => {
  try {
    const xml = await (await fetch(SITE + "/sitemap.xml")).text();
    const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => {
      const loc = (m[1].match(/<loc>(.*?)<\/loc>/) || [])[1];
      const mod = (m[1].match(/<lastmod>(.*?)<\/lastmod>/) || [])[1];
      return { loc, mod };
    });
    const cutoff = Date.now() - 3 * 24 * 60 * 60 * 1000;
    const urls = entries
      .filter((e) => e.loc && (e.loc.includes("/blog") || (e.mod && new Date(e.mod).getTime() >= cutoff)))
      .map((e) => e.loc);
    if (!urls.length) return { statusCode: 200, body: "Nothing new to ping" };
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: "www.prinfluence.com",
        key: KEY,
        keyLocation: SITE + "/" + KEY + ".txt",
        urlList: urls,
      }),
    });
    console.log("IndexNow", res.status, urls);
    return { statusCode: 200, body: "IndexNow " + res.status };
  } catch (err) {
    console.log("IndexNow error", err);
    return { statusCode: 200, body: "IndexNow error" };
  }
};
