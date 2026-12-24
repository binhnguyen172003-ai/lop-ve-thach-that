// Dựng 4 trang riêng cho Google (Khối H, Khối V, Bình Phú, Kim Quan), chân trang chủ và sitemap.xml.
// Số điện thoại, địa chỉ, lịch học, lịch thi lấy từ data/noi-dung.js nên chỉ cần sửa ở đó.
// Chạy tay: node scripts/trang-seo.mjs   (GitHub tự chạy mỗi lần đưa web lên)
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { LIEN_HE, LICH_THI, NAM_THI, CA_HOC, THOI_GIAN_BIEU, GIAO_VIEN, TRUONG } from "../data/noi-dung.js";

const goc = new URL("../", import.meta.url);
const WEB = "https://binhnguyen172003-ai.github.io/lop-ve-thach-that/";   // đổi tên miền thì sửa dòng này và phần đầu index.html
const TEN = "Học Vẽ Không Vui", TEN_KHAC = "Dreamers - Lớp vẽ Thạch Thất";
const e = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const so = s => String(s).replace(/\D/g, "");
const GOI = "tel:" + so(LIEN_HE.sdt), ZALO = LIEN_HE.zaloLink || "https://zalo.me/" + so(LIEN_HE.zalo);
const NGAY = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const TEN_NGAY = { T2: "Thứ 2", T3: "Thứ 3", T4: "Thứ 4", T5: "Thứ 5", T6: "Thứ 6", T7: "Thứ 7", CN: "Chủ nhật" };
const EN = { T2: "Monday", T3: "Tuesday", T4: "Wednesday", T5: "Thursday", T6: "Friday", T7: "Saturday", CN: "Sunday" };

const TRANG = [
  { slug: "luyen-thi-khoi-h", nhan: "Luyện thi Khối H", khoi: "H",
    title: "Luyện thi vẽ Khối H ở Thạch Thất, Hà Nội",
    mota: "Lớp luyện thi Khối H tại Thạch Thất: hình hoạ người, bố cục màu, thi thử như thi thật. Hai cơ sở Bình Phú và Kim Quan, học thử 1 tuần.",
    h1: "Luyện thi vẽ Khối H ở Thạch Thất",
    mo: "Khối H thi 1 môn văn hoá và 2 bài vẽ, hợp với em muốn học thiết kế đồ hoạ, thời trang, hội hoạ hay nội thất của Mỹ thuật Công nghiệp. Ở lớp, em học hình hoạ và màu song song, bắt đầu được cả khi chưa từng học vẽ.",
    thi: [
      ["ĐH Mỹ thuật Công nghiệp", "Hình hoạ người, bố cục màu", "Văn hoặc Toán"],
      ["ĐH Kiến trúc Hà Nội", "Hình hoạ người, bố cục màu", "Môn văn hoá theo tổ hợp"],
      ["ĐH Xây dựng Hà Nội", "Hình hoạ người, bố cục màu", "Văn hoặc Toán"],
      ["Trường KH Liên ngành & Nghệ thuật, ĐHQGHN", "Tĩnh vật, nhân vật màu", "Môn văn hoá theo tổ hợp"],
      ["ĐH Sư phạm Nghệ thuật TW", "Hình hoạ tượng, vẽ màu (trang trí)", "Văn"],
      ["ĐH Mỹ thuật Việt Nam", "Hình hoạ người, bố cục màu", "Văn"]],
    hoc: [
      ["Hình hoạ", "Đi từ kéo nét, sắc độ, khối cơ bản lên tượng, chân dung rồi hình hoạ người. Mỗi bài theo 5 bước: dựng hình, tỷ lệ, cấu trúc, sáng tối, hoàn thiện."],
      ["Bố cục màu", "Học cách phối màu, sắp mảng chính phụ rồi làm bài theo đề của từng trường."],
      ["Luyện đề", "Vẽ đúng thời gian thi, thi thử tại lớp và tại phòng thi trường đại học."]],
    chon: ["Em thích màu sắc, hình ảnh, thời trang, đồ hoạ.", "Em mạnh Văn, hoặc mạnh Toán nhưng muốn thi 2 bài vẽ.", "Em chấp nhận tập đều cả hình hoạ lẫn màu mỗi tuần."],
    lichThi: x => x.truong === "MTCN" || x.truong === "SP" || x.truong === "QG" || (x.truong === "HAU" && /Khối H/.test(x.dot)),
    anh: [["linh-mau", "Bài bố cục màu của học viên lớp"], ["thuy-chan-dung", "Bài hình hoạ chân dung của học viên lớp"], ["khang-mau", "Bài bố cục màu của học viên lớp"]] },
  { slug: "luyen-thi-khoi-v", nhan: "Luyện thi Khối V", khoi: "V",
    title: "Luyện thi vẽ Khối V ở Thạch Thất, Hà Nội",
    mota: "Lớp luyện thi Khối V tại Thạch Thất cho em muốn học kiến trúc: hình hoạ tượng, Mỹ thuật 2, thi thử. Cơ sở Bình Phú, Kim Quan, học thử 1 tuần.",
    h1: "Luyện thi vẽ Khối V ở Thạch Thất",
    mo: "Khối V thi Toán, 1 môn văn hoá và 1 đến 2 bài vẽ, hợp với em muốn học kiến trúc, quy hoạch, cảnh quan hay nội thất. Từ 2027, Thiết kế nội thất của Kiến trúc Hà Nội dự kiến xét Khối V. Phần vẽ của lớp tập trung vào hình hoạ tượng và Mỹ thuật 2.",
    thi: [
      ["ĐH Kiến trúc Hà Nội", "Hình hoạ tượng, Mỹ thuật 2", "Toán và môn văn hoá theo tổ hợp"],
      ["ĐH Xây dựng Hà Nội", "Hình hoạ, sáng tác", "Toán nhân 2, Lý hoặc Anh"],
      ["Trường KH Liên ngành & Nghệ thuật, ĐHQGHN", "Mỹ thuật 2, có thêm phỏng vấn", "Toán và môn văn hoá theo tổ hợp"]],
    hoc: [
      ["Hình hoạ tượng", "Học khối cơ bản và tĩnh vật trước, sau đó dựng tượng: đúng dáng, đúng tỷ lệ rồi mới lên sắc độ."],
      ["Mỹ thuật 2", "Tập sắp xếp hình khối, sắc độ và ý tưởng trên giấy. Học sinh lớp 10, 11 nên làm quen sớm vì phần này cần thời gian ngấm."],
      ["Luyện đề", "Vẽ đúng thời gian thi, thi thử tại lớp và tại phòng thi trường đại học."]],
    chon: ["Em học chắc Toán và thích không gian, công trình.", "Em muốn vẽ chì nhiều hơn vẽ màu.", "Em cần lịch học vẽ xen được với lịch ôn Toán, Lý, Anh."],
    lichThi: x => x.truong === "XD" || x.truong === "QG" || (x.truong === "HAU" && /Khối V/.test(x.dot)),
    anh: [["hoan-vua", "Bài hình hoạ tượng của học viên lớp"], ["bao-sac-do", "Bài bố cục sắc độ Mỹ thuật 2 của học viên lớp"], ["nam-sac-do", "Bài Mỹ thuật 2 của học viên lớp"]] },
  { slug: "lop-ve-binh-phu", nhan: "Lớp vẽ Bình Phú", coso: "Bình Phú",
    title: "Lớp vẽ Bình Phú, Thạch Thất · Luyện thi Khối H - V",
    mota: "Lớp vẽ tại Nủa, Bình Phú, Thạch Thất: có lớp các tối từ thứ 2 đến thứ 7, học màu cả ngày Chủ nhật. Xem lịch học, chỉ đường và học thử 1 tuần.",
    h1: "Lớp vẽ ở Bình Phú, Thạch Thất",
    mo: "Cơ sở Bình Phú có lớp các tối từ thứ 2 đến thứ 7, phần lớn là hình hoạ. Em bận học ở trường vẫn dễ chọn được buổi. Chủ nhật học màu cả sáng và chiều.",
    hop: ["Em cần tập hình hoạ nhiều buổi mỗi tuần.", "Em thi Khối V, cần Mỹ thuật 2 đi cùng hình hoạ.", "Em chỉ rảnh buổi tối ngày thường."],
    anh: [["bao-tuong", "Bài hình hoạ tượng cơ bản của học viên lớp"], ["thuy-chan-dung", "Bài chân dung của học viên lớp"]] },
  { slug: "lop-ve-kim-quan", nhan: "Lớp vẽ Kim Quan", coso: "Kim Quan",
    title: "Lớp vẽ Kim Quan, Thạch Thất · Luyện thi Khối H - V",
    mota: "Lớp vẽ tại 162 đường 84, Kim Quan, Thạch Thất: học màu tối thứ 5, thứ 7 và Chủ nhật, có hình hoạ và Mỹ thuật 2. Học thử 1 tuần.",
    h1: "Lớp vẽ ở Kim Quan, Thạch Thất",
    mo: "Cơ sở Kim Quan nằm trên đường 84, dạy nhiều buổi màu nhất: tối thứ 5, thứ 7 và Chủ nhật. Hình hoạ học tối thứ 6 và chiều Chủ nhật, Mỹ thuật 2 học tối thứ 3.",
    hop: ["Em thi Khối H, cần nhiều buổi màu.", "Em học dồn vào cuối tuần, Chủ nhật có đủ cả ba ca.", "Em muốn học cả hình hoạ, màu và Mỹ thuật 2 tại một chỗ."],
    anh: [["linh-mau", "Bài bố cục màu của học viên lớp"], ["nam-sac-do", "Bài Mỹ thuật 2 của học viên lớp"]] },
];

const coSo = ten => LIEN_HE.coSo.find(c => c.ten.includes(ten));
const KICH_THUOC = JSON.parse(await readFile(new URL("scripts/trang-seo-anh.json", goc), "utf8"));
const anh = ds => `<div class="anh">${ds.map(([f, alt]) => { const [w, h] = KICH_THUOC[f]; return `<img src="../assets/img/bai-ve/nho/${f}.webp" alt="${e(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async">`; }).join("")}</div>`;
const ds = l => `<ul>${l.map(x => `<li>${e(x)}</li>`).join("")}</ul>`;

function lichHoc(ten) {
  const b = THOI_GIAN_BIEU["Cơ sở " + ten];
  return `<table class="lich"><thead><tr><th scope="col">Ngày</th>${CA_HOC.map(c => `<th scope="col">${e(c.ten)}<small>${e(c.gio)}</small></th>`).join("")}</tr></thead><tbody>${
    NGAY.filter(n => CA_HOC.some(c => b[c.ma]?.[n])).map(n => `<tr><th scope="row">${TEN_NGAY[n]}</th>${CA_HOC.map(c => `<td>${e(b[c.ma]?.[n] || "–")}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
function gioMo(ten) {
  const b = THOI_GIAN_BIEU["Cơ sở " + ten];
  return CA_HOC.flatMap(c => {
    const ngay = NGAY.filter(n => b[c.ma]?.[n]), g = [...c.gio.matchAll(/(\d+)h(\d+)/g)].map(m => m[1].padStart(2, "0") + ":" + m[2]);
    return ngay.length ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: ngay.map(n => EN[n]), opens: g[0], closes: g[1] }] : [];
  });
}
function bangThi(t) {
  const l = LICH_THI.filter(t.lichThi).sort((a, b) => a.ngay.localeCompare(b.ngay));
  return `<table><thead><tr><th scope="col">Ngày</th><th scope="col">Trường</th><th scope="col">Đợt</th></tr></thead><tbody>${l.map(x =>
    `<tr><td class="ngay">${e(x.hienThi)}</td><td>${e(x.ten)}</td><td>${e(x.dot)}${x.nguon ? ` · <a href="${e(x.nguon)}" rel="noopener" target="_blank">Nguồn</a>` : ""}</td></tr>`).join("")}</tbody></table>`;
}
const giaoVien = k => `<ul class="gv">${GIAO_VIEN.filter(g => !g.nghi && (g.khoi || "").includes(k)).map(g =>
  `<li><b>${e(g.ten)}</b><span>${e(g.vaiTro)}${g.truong && TRUONG[g.truong] ? " · " + e(TRUONG[g.truong].ten) : ""}</span></li>`).join("")}</ul>`;

const theCoSo = () => `<div class="hai">${LIEN_HE.coSo.map(c => { const t = TRANG.find(x => x.coso && c.ten.includes(x.coso));
  return `<div class="the"><h3>${e(c.ten)}</h3><p>${e(c.diaChi)}</p><p><a href="../${t.slug}/">Xem lịch học</a> · <a href="${e(c.map)}" target="_blank" rel="noopener">Chỉ đường</a></p></div>`; }).join("")}</div>`;

function than(t) {
  if (t.khoi) return `
<section><h2>Các trường thi gì ở Khối ${t.khoi}</h2><table><thead><tr><th scope="col">Trường</th><th scope="col">Bài vẽ</th><th scope="col">Văn hoá</th></tr></thead><tbody>${t.thi.map(r => `<tr>${r.map((x, i) => i ? `<td>${e(x)}</td>` : `<th scope="row">${e(x)}</th>`).join("")}</tr>`).join("")}</tbody></table>
<p class="nho">Lớp tổng hợp. Môn thi và cách tính điểm có thể đổi theo năm, em xem lại đề án ${NAM_THI} của trường trước khi đăng ký. <a href="../#tinh-diem">Xem điểm chuẩn và tính điểm của em</a></p></section>
<section><h2>Em học gì ở lớp</h2><div class="ba">${t.hoc.map(([a, b]) => `<div><h3>${e(a)}</h3><p>${e(b)}</p></div>`).join("")}</div>${anh(t.anh)}</section>
<section><h2>Khối ${t.khoi} hợp với em nào</h2>${ds(t.chon)}<p>Còn phân vân thì xem <a href="../luyen-thi-khoi-${t.khoi === "H" ? "v" : "h"}/">Khối ${t.khoi === "H" ? "V" : "H"}</a> để so sánh, hoặc nhắn lớp để được tư vấn.</p></section>
<section><h2>Lịch thi năng khiếu Khối ${t.khoi} năm ${NAM_THI}</h2>${bangThi(t)}<p class="nho">Lịch dự kiến, trường có thể thay đổi. <a href="../#lich-thi">Xem lịch đầy đủ các trường</a></p></section>
<section><h2>Người dạy Khối ${t.khoi}</h2>${giaoVien(t.khoi)}</section>
<section><h2>Học ở đâu</h2>${theCoSo()}</section>`;
  const c = coSo(t.coso), kia = TRANG.find(x => x.coso && x !== t);
  return `
<section><h2>Địa chỉ và liên hệ</h2><div class="the"><p><b>${e(c.diaChi)}</b></p><p>Gọi: <a class="so" href="${GOI}">${e(LIEN_HE.sdt)}</a> · Zalo: <a class="so" href="${e(ZALO)}" target="_blank" rel="noopener">${e(LIEN_HE.zaloHienThi)}</a></p><p><a class="nut" href="${e(c.map)}" target="_blank" rel="noopener">Chỉ đường trên Google Maps</a></p></div></section>
<section><h2>Lịch học tại ${e(t.coso)}</h2>${lichHoc(t.coso)}<p class="nho">Lịch có thể đổi theo từng khoá, lớp sẽ báo khi xếp lớp.</p></section>
<section><h2>Cơ sở này hợp với em nào</h2>${ds(t.hop)}${anh(t.anh)}</section>
<section><h2>Luyện thi theo khối</h2><p>Môn thi, lịch thi và cách lớp dạy từng khối: <a href="../luyen-thi-khoi-h/">luyện thi Khối H</a>, <a href="../luyen-thi-khoi-v/">luyện thi Khối V</a>.</p><p>Nhà ở gần ${e(kia.coso)} hơn? Xem <a href="../${kia.slug}/">lịch học cơ sở ${e(kia.coso)}</a>.</p></section>`;
}

function jsonld(t) {
  const url = WEB + t.slug + "/", g = [{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: TEN, item: WEB }, { "@type": "ListItem", position: 2, name: t.nhan, item: url }] }];
  if (t.coso) { const c = coSo(t.coso), p = c.diaChi.split(", ");
    g.push({ "@type": "LocalBusiness", "@id": url + "#co-so", name: `${TEN} - ${t.coso}`, alternateName: TEN_KHAC, url, telephone: "+84" + so(LIEN_HE.sdt).slice(1), image: WEB + "assets/img/bia-share.jpg", hasMap: c.map,
      address: { "@type": "PostalAddress", streetAddress: p.slice(0, -2).join(", "), addressLocality: p.at(-2), addressRegion: p.at(-1), addressCountry: "VN" },
      openingHoursSpecification: gioMo(t.coso), parentOrganization: { "@id": WEB + "#lop" } });
  } else g.push({ "@type": "Service", name: t.h1, serviceType: "Luyện thi năng khiếu Khối " + t.khoi, url, areaServed: "Thạch Thất, Hà Nội", provider: { "@id": WEB + "#lop" } });
  return JSON.stringify({ "@context": "https://schema.org", "@graph": g }).replace(/</g, "\\u003c");
}

const chan = tien => `<b>${TEN}</b> (${e(TEN_KHAC)}) · Luyện thi năng khiếu Khối H - V
<div class="chan-lop">${LIEN_HE.coSo.map(c => `<span>${e(c.ten)}: ${e(c.diaChi)}</span>`).join("")}<span>Gọi <a class="so" href="${GOI}">${e(LIEN_HE.sdt)}</a> · Zalo <a class="so" href="${e(ZALO)}" target="_blank" rel="noopener">${e(LIEN_HE.zaloHienThi)}</a></span>
<span class="chan-link">${TRANG.map(t => `<a href="${tien}${t.slug}/">${e(t.nhan)}</a>`).join("")}</span></div>`;

const trang = t => `<!doctype html>
<html lang="vi" data-theme="dark">
<!-- File này do scripts/trang-seo.mjs dựng ra. Đừng sửa ở đây, lần đưa web lên sau sẽ bị ghi đè. -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(t.title)}</title>
<meta name="description" content="${e(t.mota)}">
<link rel="canonical" href="${WEB}${t.slug}/">
<meta property="og:type" content="website"><meta property="og:locale" content="vi_VN"><meta property="og:site_name" content="${TEN}">
<meta property="og:url" content="${WEB}${t.slug}/"><meta property="og:title" content="${e(t.title)}"><meta property="og:description" content="${e(t.mota)}">
<meta property="og:image" content="${WEB}assets/img/bia-share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#15171b">
<script type="application/ld+json">${jsonld(t)}</script>
<script>try{var t=localStorage.getItem("lvkv-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="icon" type="image/png" sizes="64x64" href="../assets/img/favicon-b1.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Be+Vietnam+Pro:wght@400;600;700&display=swap" media="print" onload="this.media='all'">
<link rel="stylesheet" href="../assets/css/trang.css">
</head>
<body>
<header class="dau"><a class="ten" href="../"><img src="../assets/img/brand-b1.png" alt="" width="36" height="36">${TEN}</a><a class="nut nho-nut" href="../#dang-ky">Học thử</a></header>
<main>
<div class="mo"><h1>${e(t.h1).replace(/(Khối|Bình|Kim|Thạch) /g, "$1&nbsp;")}</h1><p>${e(t.mo)}</p>
<div class="nuts"><a class="nut chinh" href="../#dang-ky">Đăng ký học thử 1 tuần</a><a class="nut" href="${e(ZALO)}" target="_blank" rel="noopener">Nhắn Zalo</a></div></div>
${than(t)}
<section class="cuoi"><h2>Học thử 1 tuần trước khi quyết định</h2><p>Không học tiếp thì không mất phí. Nếu học tiếp, học phí tính từ ngày đầu học thử.</p><div class="nuts"><a class="nut chinh" href="../#dang-ky">Đăng ký học thử</a><a class="nut" href="${GOI}">Gọi ${e(LIEN_HE.sdt)}</a></div></section>
</main>
<footer>${chan("../")}</footer>
</body>
</html>
`;

for (const t of TRANG) { await mkdir(new URL(t.slug + "/", goc), { recursive: true }); await writeFile(new URL(t.slug + "/index.html", goc), trang(t)); }

// Chân trang chủ: thay phần nằm giữa hai dấu mốc
const fi = new URL("index.html", goc), html = await readFile(fi, "utf8"), moc = /(<!-- chan-lop -->)[\s\S]*?(<!-- \/chan-lop -->)/;
if (!moc.test(html)) throw new Error("Không thấy dấu mốc chan-lop trong index.html");
await writeFile(fi, html.replace(moc, (_, a, b) => a + chan("") + b));

await writeFile(new URL("sitemap.xml", goc), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["", ...TRANG.map(t => t.slug + "/")].map(u => `  <url><loc>${WEB}${u}</loc></url>`).join("\n")}
</urlset>
`);
console.log("Đã dựng " + TRANG.length + " trang, chân trang chủ và sitemap.xml");
