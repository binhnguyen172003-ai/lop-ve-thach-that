// Lấy ghim mới của Pinterest lớp, ghi data/pin-moi.json (ảnh, bảng, ngày đăng) cho mục Bài vẽ nổi bật.
// Chạy trong GitHub Actions trước khi đưa web lên (mỗi lần cập nhật web và 3 giờ một lần).
// Ngày đăng lấy từ RSS của Pinterest (25 ghim mới nhất); ghim cũ hơn thì ước theo số thứ tự ghim.
import { writeFile, readFile } from "node:fs/promises";
const ten = process.argv[2] || "LOVE_OF_B1", ra = new URL("../data/pin-moi.json", import.meta.url);
const giai = t => String(t || "").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
try {
  const [pd, rss] = await Promise.all([
    fetch(`https://widgets.pinterest.com/v3/pidgets/users/${ten}/pins/`).then(r => r.json()),
    fetch(`https://www.pinterest.com/${ten}/feed.rss`).then(r => r.text()) ]);
  const ngay = new Map([...rss.matchAll(/<item>[\s\S]*?\/pin\/(\d+)\/[\s\S]*?<pubDate>([^<]+)<\/pubDate>[\s\S]*?<\/item>/g)].map(m => [m[1], Date.parse(m[2])]));
  const moc = [...ngay].map(([id, t]) => [BigInt(id), t]).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const uoc = id => { const x = BigInt(id); if (ngay.has(id)) return [ngay.get(id), false];
    const sau = moc.find(m => m[0] > x), truoc = [...moc].reverse().find(m => m[0] < x);
    if (sau && truoc) return [Math.round(truoc[1] + Number(x - truoc[0]) / Number(sau[0] - truoc[0]) * (sau[1] - truoc[1])), true];
    return [sau ? sau[1] : truoc ? truoc[1] : 0, true]; };
  const ds = (pd.data?.pins || []).filter(p => /^\d+$/.test(p.id) && /^https:\/\/i\.pinimg\.com\//.test(p.images?.["237x"]?.url || "")).map(p => {
    const [t, u] = uoc(p.id), b = giai(p.board?.name);
    return { id: p.id, anh: p.images["237x"].url, anhLon: p.images["564x"]?.url || p.images["237x"].url, bang: /ghim của bạn/i.test(b) ? "" : b, ngay: t ? new Date(t).toISOString() : "", uoc: u || undefined }; })
    .sort((a, b) => (BigInt(b.id) > BigInt(a.id) ? 1 : -1));
  if (!ds.length) throw new Error("Pinterest không trả ghim");
  await writeFile(ra, JSON.stringify({ capNhat: new Date().toISOString(), link: `https://www.pinterest.com/${ten}/`, tong: pd.data?.user?.pin_count || null, ghim: ds }) + "\n");
  console.log(`Đã lấy ${ds.length} ghim, ${ngay.size} ghim có ngày chính xác.`);
} catch (e) {
  console.log("::warning::Chưa lấy được ghim Pinterest, giữ file cũ: " + e.message);
  try { await readFile(ra); } catch { await writeFile(ra, JSON.stringify({ ghim: [] }) + "\n"); }
}
