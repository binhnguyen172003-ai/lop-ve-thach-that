// NHẮC HỌC: buổi học em tự chọn, sắp tới giờ, đã đến lớp chưa, hôm nay vẽ chưa.
// Chỉ tính toán, không đụng tới trang nên kiểm thử riêng được.
export const GIO_NHAC_VE = 20 * 60;                                        // từ 20h mới hỏi "hôm nay vẽ chưa"
const THU_ICS = { T2: "MO", T3: "TU", T4: "WE", T5: "TH", T6: "FR", T7: "SA", CN: "SU" };
const THU_TU = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
export const maBuoi = b => `${b.thu}-${b.ca}`;
const hai = n => String(n).padStart(2, "0");
const ngayCong = (iso, n) => new Date(Date.parse(iso + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);

// "18h15–21h00" → [1095, 1260] (phút trong ngày)
export function khungGio(gio) {
  return String(gio).split(/[–-]/).map(x => { const m = x.match(/(\d+)h(\d*)/); return m ? +m[1] * 60 + +(m[2] || 0) : 0; });
}
// Các buổi lớp có mở ở cơ sở của em. Online hoặc chưa rõ cơ sở thì thấy cả hai nơi.
export function buoiCuaLop(tkb, caHoc, coSo) {
  const ks = Object.keys(tkb), dung = ks.filter(k => coSo && k.includes(coSo)), ds = [];
  THU_TU.forEach(thu => caHoc.forEach(c => { const o = (dung.length ? dung : ks).filter(k => tkb[k][c.ma]?.[thu]);
    if (o.length) ds.push({ thu, ca: c.ma, tenCa: c.ten, gio: c.gio, mon: [...new Set(o.map(k => tkb[k][c.ma][thu]))].join(" / "), noi: o.map(k => k.replace("Cơ sở ", "")).join(", ") }); }));
  return ds;
}
const conLai = p => p >= 60 ? `${Math.floor(p / 60)} giờ${p % 60 ? ` ${p % 60} phút` : ""}` : `${p} phút`;
const daDi = v => ["co", "muon", "bu"].includes(v);

// Buổi hôm nay của em và em đã trả lời / được điểm danh chưa
export function buoiHomNay({ hom, thu, buoi, lichEm, diemDanh, hoiDi }) {
  return buoi.filter(b => b.thu === thu && (lichEm || []).includes(maBuoi(b)))
    .map(b => { const k = `${hom}_${b.ca}`, dd = (diemDanh || {})[k]; return { ...b, khoa: k, dd: dd || "", tra: (hoiDi || {})[k] || "" }; });
}
// Hôm nay đã cầm bút: em tự báo, đã nộp bài, hoặc đã đi học
export const veRoi = ({ hom, veNgay, ngayNop, homNay }) => !!(veNgay || {})[hom] || (ngayNop || []).includes(hom) || (homNay || []).some(b => daDi(b.dd) || b.tra === "co");

// Bài về nhà gọn một dòng để nhắc: một ý thì giữ nguyên, nhiều ý thì kể tên từng phần
export const nhaGon = b => { const n = (b && b.nha) || [], t = n.length > 1 ? "Làm đủ: " + n.map(x => String(x).split(":")[0].trim().toLowerCase()).join(", ") + "." : String(n[0] || ""); return t.length > 160 ? t.slice(0, 157).trimEnd() + "…" : t; };
// Có lịch học hôm nay, buổi đã xong mà chưa nộp bài nào trong ngày: nhắc vẽ gì ở nhà để kịp chuyên đề
export function nhacKipBai({ hom, phut, homNay, ngayNop, baiTiep }) {
  const da = (homNay || []).filter(b => (khungGio(b.gio)[1] || 0) <= phut);
  if (!da.length || (ngayNop || []).includes(hom)) return null;
  const mon = [...new Set(da.map(b => b.mon))].join(" / "), nha = nhaGon(baiTiep);
  return { id: "kip-" + hom, icon: "📌", muc: "gap", tieuDe: `Hôm nay em có buổi ${mon} nhưng chưa có bài nộp`,
    nd: baiTiep ? `Tối nay vẽ ở nhà để kịp lớp: ${baiTiep.nhan} – ${baiTiep.ten}.${nha ? " " + nha : ""} Vẽ xong chụp ảnh nộp trên web.` : "Tối nay vẽ lại bài trên lớp hôm nay, sửa đúng lỗi anh chị đã chỉ, rồi chụp ảnh nộp trên web." };
}
// Tin giáo viên gửi riêng: có lịch hôm nay mà chưa có bài
export function tinKipBai(ten, mon, baiTiep) {
  const goi = String(ten || "").trim().split(/\s+/).pop() || "em", nha = nhaGon(baiTiep);
  return `${goi} ơi, hôm nay em có lịch buổi ${mon} mà anh chưa thấy bài của em trên web.\n` +
    (baiTiep ? `Để kịp chuyên đề của lớp, tối nay em vẽ bài ${baiTiep.nhan} – ${baiTiep.ten}.${nha ? `\nBài về nhà: ${nha}` : ""}\n` : "Tối nay em vẽ lại bài trên lớp, sửa đúng lỗi anh chị đã chỉ.\n") +
    "Vẽ xong em chụp ảnh nộp trên web giúp anh. Nếu hôm nay em nghỉ thì nhắn anh một câu nhé.";
}

export function nhacHoc({ hom, phut, homNay, veRoi: ve, conBai, ngayNop, baiTiep }) {
  const ds = [], kip = nhacKipBai({ hom, phut, homNay, ngayNop, baiTiep });
  homNay.forEach(b => {
    if (b.dd || b.tra) return;                                             // đã điểm danh hoặc em đã trả lời thì thôi hỏi
    const [tu] = khungGio(b.gio), con = tu - phut;
    if (con > 120) ds.push({ id: "hoc-" + b.khoa, icon: "🎨", muc: "", tieuDe: `Hôm nay em có buổi ${b.mon}`, nd: `${b.tenCa} ${b.gio}, ${b.noi}.` });
    else if (con > 0) ds.push({ id: "saptoi-" + b.khoa, icon: "⏰", muc: "gap", tieuDe: `Còn ${conLai(con)} là tới buổi ${b.mon}`, nd: `${b.gio}, ${b.noi}. Mang theo bài về nhà để anh chị xem.` });
    else if (con <= -15) ds.push({ id: "dihoc-" + b.khoa, icon: "📍", muc: "gap", tieuDe: "Hôm nay em đã đến lớp chưa?", nd: `Buổi ${b.mon} bắt đầu lúc ${String(b.gio).split(/[–-]/)[0]}. Bấm để trả lời.` });
  });
  if (kip) ds.push(kip);
  else if (phut >= GIO_NHAC_VE && !ve) ds.push({ id: "ve-" + hom, icon: "✏️", muc: "gap", tieuDe: "Sắp hết ngày rồi, hôm nay em đã vẽ chưa?",
    nd: conBai ? `Em còn ${conBai} bài chưa nộp. Vẽ một chút tối nay cho đỡ dồn.` : "Kéo nét 15 phút cũng được, miễn là ngày nào cũng cầm bút." });
  return ds;
}
// 7 ngày gần nhất, cũ trước mới sau
export const bayNgay = (hom, daVe) => Array.from({ length: 7 }, (_, i) => { const n = ngayCong(hom, i - 6); return { ngay: n, thu: ["CN", ...THU_TU.slice(0, 6)][new Date(n + "T00:00:00Z").getUTCDay()], ve: !!daVe(n) }; });

/* ---------- Đưa vào lịch điện thoại: máy tự báo cả khi không mở web ---------- */
export function suKienLich({ hom, thu, buoi, lichEm }) {
  const nhom = {};
  buoi.filter(b => (lichEm || []).includes(maBuoi(b))).forEach(b => (nhom[b.ca] ||= []).push(b));
  const i0 = THU_TU.indexOf(thu), gio = p => `T${hai(Math.floor(p / 60))}${hai(p % 60)}00`, gon = s => s.replace(/-/g, "");
  const ds = Object.values(nhom).map(bs => { const [tu, den] = khungGio(bs[0].gio), toi = Math.min(...bs.map(b => (THU_TU.indexOf(b.thu) - i0 + 7) % 7)), ng = gon(ngayCong(hom, toi));
    return { id: "hoc-" + bs[0].ca, nut: `Lịch học ${bs[0].tenCa.toLowerCase()}`, ten: "Học vẽ ở lớp Dreamers", mo: "Mang theo bài về nhà để anh chị xem.", noi: [...new Set(bs.map(b => b.noi))].join(", "), tu: ng + gio(tu), den: ng + gio(den), lap: "FREQ=WEEKLY;BYDAY=" + bs.map(b => THU_ICS[b.thu]).join(","), truoc: 60 }; });
  const ng = gon(hom);
  return [...ds, { id: "ve", nut: "Nhắc vẽ mỗi tối 20h", ten: "Hôm nay em đã vẽ chưa?", mo: "Làm bài về nhà hoặc kéo nét 15 phút, xong thì chụp ảnh nộp trên web lớp.", noi: "", tu: ng + gio(GIO_NHAC_VE), den: ng + gio(GIO_NHAC_VE + 15), lap: "FREQ=DAILY", truoc: 0 }];
}
export const linkGoogleLich = s => "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: s.ten, details: s.mo, location: s.noi, dates: `${s.tu}/${s.den}`, ctz: "Asia/Ho_Chi_Minh", recur: "RRULE:" + s.lap });
export function tepLich(ds) {
  const sach = t => String(t).replace(/([\\;,])/g, "\\$1"), utc = x => { const d = new Date(Date.UTC(+x.slice(0, 4), +x.slice(4, 6) - 1, +x.slice(6, 8), +x.slice(9, 11), +x.slice(11, 13))); return d.toISOString().slice(0, 19).replace(/[-:]/g, ""); };
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Dreamers//Lich hoc//VI", "BEGIN:VTIMEZONE", "TZID:Asia/Ho_Chi_Minh", "BEGIN:STANDARD", "DTSTART:19700101T000000", "TZOFFSETFROM:+0700", "TZOFFSETTO:+0700", "END:STANDARD", "END:VTIMEZONE",
    ...ds.flatMap(s => ["BEGIN:VEVENT", `UID:${s.id}@lop-ve-thach-that`, `DTSTAMP:${utc(s.tu)}Z`, `DTSTART;TZID=Asia/Ho_Chi_Minh:${s.tu}`, `DTEND;TZID=Asia/Ho_Chi_Minh:${s.den}`, `RRULE:${s.lap}`, `SUMMARY:${sach(s.ten)}`, `DESCRIPTION:${sach(s.mo)}`, ...(s.noi ? [`LOCATION:${sach(s.noi)}`] : []), "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${sach(s.ten)}`, `TRIGGER:-PT${s.truoc}M`, "END:VALARM", "END:VEVENT"]), "END:VCALENDAR", ""].join("\r\n");
}

/* ---------- Đơn học thử → đơn vào lớp: em chỉ gõ một lần ---------- */
export function tuDonHocThu(d) {
  if (!d) return {};
  const muon = d["dk-khoi"] || "", lop = d["dk-lop"] || "", gc = [d["dk-ranh"] && `Rảnh: ${d["dk-ranh"]}`, d["dk-ghichu"]].filter(Boolean).join(". ");
  return { "nw-ten": d["dk-ten"] || "", "rg-ten": d["dk-ten"] || "", "rg-sdtph": d["dk-sdt"] || "", "rg-cs": /Bình Phú|Kim Quan/.exec(d["dk-hinh"] || "")?.[0] || (/online/i.test(d["dk-hinh"] || "") ? "Online" : ""),
    "rg-ct": /^Chưa rõ/.test(muon) ? "Chưa rõ, nhờ anh chị xếp" : muon, "rg-khoi": /Khối [HV]/.exec(muon)?.[0] || (muon === "Vẽ cơ bản" ? "Cơ bản" : ""), "rg-truongthi": d["dk-truong"] || "",
    "rg-lophoc": lop === "Thi lại" ? "Đã tốt nghiệp" : lop, "rg-gc": gc.slice(0, 300) };
}
