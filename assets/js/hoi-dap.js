// BÉ CHÌ TRẢ LỜI HỌC VIÊN: tình hình học của chính em, việc cần làm, học tới đâu, và cách dùng từng phần trên web.
// Chạy bằng luật ngay trên máy, không cần AI. traLoiEm(câu hỏi, E) → { p, ul, cuoi, muc, nop } hoặc null khi không phải câu Chì biết.
// E do app.js gom từ dữ liệu của chính em (window.__emHoc). Chữ trả về là chữ thường, **đậm** thì tro-ly.js đổi thành in đậm.
import { bo } from "./chi-duong.js?v=20261226d";
import { CAU_MAU, CAU_CHUAN } from "./cau-mau.js?v=20261226d";
const THU = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"], TEN_THU = { T2: "thứ Hai", T3: "thứ Ba", T4: "thứ Tư", T5: "thứ Năm", T6: "thứ Sáu", T7: "thứ Bảy", CN: "Chủ nhật" };
// Chữ viết tắt hay gặp trong tin nhắn của học viên
const TAT = { k: "khong", ko: "khong", kh: "khong", hok: "khong", khg: "khong", kg: "khong", dc: "duoc", dk: "duoc", bt: "bai tap", btvn: "bai tap ve nha", pass: "mat khau", password: "mat khau", ntn: "the nao", tn: "the nao", nao: "nao", j: "gi", ji: "gi", r: "roi", roai: "roi", bh: "bao gio", bgio: "bao gio", bn: "bao nhieu", bnh: "bao nhieu", hnay: "hom nay", hqua: "hom qua", nx: "nhan xet", gt: "giao trinh", hh: "hinh hoa", acc: "tai khoan", tk: "tai khoan", noti: "thong bao", sdt: "so dien thoai", ava: "anh dai dien", avt: "anh dai dien", avatar: "anh dai dien", lm: "lam", mik: "em", minh: "em", tui: "em", toi: "em", to: "em", vs: "voi", cx: "cung", ns: "noi", qua: "qua", ad: "anh chi", thay: "thay", dt: "dien thoai", app: "web", trang: "trang" };
export function chuan(q) {
  const goc = String(q || "").normalize("NFC").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean), w = goc.map(x => bo(x).replace(/ /g, "")), NGAY = /^(nay|mai|qua|thu|t[2-8]|cn|chu)$/;
  return " " + w.map((t, i) => { const tr = w[i - 1] || "", s = w[i + 1] || "";
    if (t === "mk") return /^(doi|quen|dat|sai|nhap|lay|mat|lai)$/.test(tr) ? "mat khau" : "em"; if (t === "tb") return tr === "diem" ? "trung binh" : "thong bao"; if (t === "cn") return "chu nhat"; if (/^t[2-7]$/.test(t)) return "thu " + t[1];
    if (t === "hong") return goc[i] === "hỏng" || /^(bi|do|den|quat|ve|ghe|bao)$/.test(tr) ? "hong" : "khong";
    if (t === "toi") { const g = goc[i];   // tôi, tới, tối viết không dấu giống nhau
      if (g === "tôi") return "em"; if (g === "tới") return "den"; if (s === "da" || s === "thieu") return "toi"; if (g === "tối" || NGAY.test(s) || /^(ban|do|nen|che)$/.test(tr)) return "ban toi";
      return /^(dau|day|buoi|phan|bai|muc|chuyen)$/.test(s) || /^(hoc|lam|ve|buoi|sap|den)$/.test(tr) ? "den" : "em"; }
    return TAT[t] || t; }).join(" ").replace(/ban ban toi/g, "ban toi").replace(/^((be )?chi oi|cho em hoi|em hoi( chut| ti)?|a|anh chi oi) (?=\S)/, "").replace(/(?<=\S)( (vay|a|nha|nhe|ha|ta|z|v|voi|the|chi|chi oi|day|di))+$/, m => / (the|day|di)$/.test(m) && !/ (vay|a|nha|nhe|z|v|voi)/.test(m) ? m : "") + " ";
}
const so = n => Number(n).toLocaleString("vi-VN", { maximumFractionDigits: 1 }), ngan = iso => iso ? `${+iso.slice(8, 10)}/${+iso.slice(5, 7)}` : "", tien = n => Math.round(Number(n) || 0).toLocaleString("vi-VN") + "đ", hoa = s => s ? s[0].toUpperCase() + s.slice(1) : "", cong = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10), thuCua = iso => THU[(new Date(iso + "T00:00:00Z").getUTCDay() + 6) % 7];
const canLam = E => E.bai.filter(x => ["lamlai", "tre", "chua"].includes(x.tt)), xepMon = E => (E.gt?.mon || []).filter(m => m.tong), CHO = { p: ["Chì đang tải dữ liệu học của em. Chờ vài giây rồi hỏi lại nha."] };

/* ---------- Tình hình của em ---------- */
// Việc nên làm, xếp theo thứ tự làm trước. Dùng chung cho câu chào, "cần làm gì", "tình hình"
export function viecCua(E) {
  const v = [], b = E.bai, them = (chu, x = {}) => v.push({ chu, ...x });
  b.filter(x => x.tt === "lamlai").forEach(x => them(`**Vẽ lại ${x.ten}**${x.chuaDat.length ? `, chưa đạt ${x.chuaDat.join(", ").toLowerCase()}` : ""}${x.hanLai ? `, hạn ${ngan(x.hanLai)}` : ""}`, { nop: x.id, chuNop: "Nộp lại" }));
  b.filter(x => x.tt === "chua" && x.con !== null && x.con <= 2).forEach(x => them(`**Nộp ${x.ten}**, ${x.con === 0 ? "hôm nay là hạn cuối" : x.con === 1 ? "mai hết hạn" : `còn ${x.con} ngày`}`, { nop: x.id }));
  (E.hc || []).filter(x => x.buoc === "tien").forEach(x => them(`**Chuyển khoản ${tien(x.tong)} hoạ cụ** để lớp mua kịp ${ngan(x.dot)}`, { muc: "hc" }));
  b.filter(x => x.tt === "tre").forEach(x => them(`**Nộp bù ${x.ten}**, quá hạn ${-x.con} ngày, vẫn nộp được`, { nop: x.id }));
  if (E.tin) them(`Đọc **${E.tin} tin mới** anh chị nhắn`, { muc: "tin" });
  const m = xepMon(E).find(m => m.xong && m.dang && m.xong < m.tong) || xepMon(E).find(m => m.dang && m.xong < m.tong); if (m) them(`Học tiếp **${m.dang}** (${m.ten})`, { muc: "buoi" });
  b.filter(x => x.tt === "chua" && !(x.con !== null && x.con <= 2)).forEach(x => them(`Nộp ${x.ten}${x.han ? `, hạn ${ngan(x.han)}` : ""}`, { nop: x.id }));
  return v;
}
const cauBuoi = (b, hom) => b ? `${b.n === 0 ? "Hôm nay" : b.n === 1 ? "Ngày mai" : hoa(TEN_THU[b.thu]) + (b.n > 6 && hom ? " " + ngan(cong(hom, b.n)) : "")}, ca ${b.ca.toLowerCase()} ${b.gio} ở ${b.noi}: **${b.mon}**.` : "";
const buoiToi = E => { const c = cauBuoi(E.buoi, E.hom); return c ? "Buổi tới: " + c[0].toLowerCase() + c.slice(1) : ""; };
const mang = b => b?.mang ? `Mang theo: ${b.mang[0].toLowerCase() + b.mang.slice(1)}.` : "";
function traViec(E) {
  if (E.tamNghi) return { p: ["Em đang tạm nghỉ nên web không tính bài nợ. Khi nào học lại thì nhắn anh chị."], muc: ["tin"] };
  const v = viecCua(E), dau = v.slice(0, 5), nut = dau.find(x => x.nop);
  return v.length ? { p: [v.length === 1 ? "Em còn đúng một việc:" : `Em có ${v.length} việc, làm theo thứ tự này:`], ol: dau.map(x => x.chu), cuoi: (v.length > 5 ? `Còn ${v.length - 5} việc nữa, làm xong mấy việc trên rồi hỏi Chì tiếp. ` : "") + (E.buoi ? buoiToi(E) : ""), nop: nut && { id: nut.nop, chu: nut.chuNop || "Nộp bài" }, muc: [...new Set(dau.map(x => x.muc).filter(Boolean))].slice(0, 2) }
    : { p: ["Em không nợ bài nào. " + (E.buoi ? "Chuẩn bị cho buổi tới là được." : "Vẽ thêm một bài em thích để giữ tay.")], cuoi: E.buoi ? cauBuoi(E.buoi, E.hom) + " " + mang(E.buoi) : "", muc: ["gt"] };
}
function traBai(E) {
  if (E.tamNghi) return traViec(E); const can = canLam(E), cho = E.bai.filter(x => x.tt === "nop").length, xep = { lamlai: 0, chua: 1, tre: 2 }, ds = [...can].sort((a, b) => (a.tt === "chua" && a.con !== null && a.con <= 2 ? .5 : xep[a.tt] + (a.tt === "chua" ? 1.5 : 0)) - (b.tt === "chua" && b.con !== null && b.con <= 2 ? .5 : xep[b.tt] + (b.tt === "chua" ? 1.5 : 0)));
  if (!E.bai.length) return { p: ["Hiện chưa có bài tập nào được giao cho em. Học theo từng buổi trong giáo trình nha."], muc: ["buoi"] };
  if (!can.length) return { p: [`Em không còn bài nào phải nộp.${cho ? ` Có ${cho} bài đang chờ chấm.` : ""}`], muc: ["chua", "buoi"] };
  return { p: [`Em còn **${can.length} bài** cần làm, bài đứng trên làm trước:`], ol: ds.slice(0, 6).map(x => `**${x.ten}**, ${x.tt === "lamlai" ? `cần vẽ lại${x.hanLai ? `, hạn ${ngan(x.hanLai)}` : ""}` : x.tt === "tre" ? `quá hạn ${-x.con} ngày, vẫn nộp được` : !x.han ? "chưa đặt hạn" : x.con === 0 ? "hôm nay là hạn cuối" : `hạn ${ngan(x.han)}, còn ${x.con} ngày`}`), cuoi: (can.length > 6 ? `Còn ${can.length - 6} bài nữa trong mục Bài tập. ` : "") + (cho ? `${cho} bài đang chờ chấm.` : ""), nop: { id: ds[0].id, chu: ds[0].tt === "lamlai" ? "Nộp lại" : "Nộp bài" }, muc: ["nop"] };
}
const diemBai = E => E.bai.filter(x => x.diem !== null).sort((a, b) => b.luc - a.luc), tb = a => a.length ? a.reduce((n, x) => n + x.diem, 0) / a.length : null;
function haySai(E) { const d = {}; E.bai.forEach(x => (x.loi || []).forEach(l => { d[l] = (d[l] || 0) + 1; })); return Object.entries(d).sort((a, b) => b[1] - a[1]); }
function traTinhHinh(E) {
  const ds = [], d = E.dd, diem = diemBai(E), a = tb(diem.slice(0, 5)), truoc = diem.length >= 6 ? tb(diem.slice(5, 10)) : null, nop = E.bai.filter(x => x.nop).length, can = canLam(E), sai = haySai(E), v = viecCua(E);
  ds.push(d.thang.co + d.thang.vang + d.thang.phep ? `**Đi học:** tháng này có mặt ${d.thang.co} buổi, vắng ${d.thang.vang}${d.thang.phep ? `, nghỉ có phép ${d.thang.phep}` : ""}` : "**Đi học:** tháng này chưa có điểm danh");
  ds.push(E.bai.length ? `**Bài tập:** đã nộp ${nop}/${E.bai.length} bài${can.length ? `, còn ${can.length} bài phải làm` : ", không nợ bài nào"}` : "**Bài tập:** anh chị chưa giao bài nào");
  ds.push(a === null ? "**Điểm:** chưa có bài nào được chấm" : `**Điểm:** trung bình ${so(a)}/10 ở ${Math.min(5, diem.length)} bài gần nhất${truoc === null ? "" : a - truoc >= .3 ? `, tăng ${so(a - truoc)} so với trước` : truoc - a >= .3 ? `, giảm ${so(truoc - a)} so với trước` : ", giữ đều"}`);
  if (xepMon(E).length) ds.push(`**Giáo trình:** ${xepMon(E).map(m => `${m.ten} ${m.xong}/${m.tong} buổi`).join(", ")}`);
  if (sai.length) ds.push(`**Hay bị nhắc:** ${sai.slice(0, 2).map(([t, n]) => `${t.toLowerCase()} (${n} bài)`).join(", ")}`);
  if (E.hang) ds.push(`**Hạng:** ${E.hang.ma}, ${so(E.hang.xp)} XP`);
  const nhan = E.tamNghi ? "Em đang tạm nghỉ, đây là số tới lúc này." : d.lien >= 2 ? `Em đang vắng liền ${d.lien} buổi. Đi học lại là việc đầu tiên nha.` : E.bai.some(x => x.tt === "lamlai") ? "Em có bài phải vẽ lại, sửa xong mới tính học tiếp." : can.filter(x => x.tt === "tre").length >= 3 ? "Bài đang dồn. Nộp bù từng bài một, bài mới nhất trước." : !can.length && a !== null && a >= 7 ? "Em đang giữ nhịp tốt." : "Tình hình của em tới hôm nay:";
  return { p: [nhan], ul: ds, cuoi: v.length ? `Việc nên làm trước: ${v[0].chu}.` : "", nop: v[0]?.nop && { id: v[0].nop, chu: v[0].chuNop || "Nộp bài" }, muc: sai.length || diem.length ? ["chua"] : ["gt"] };
}
function traDenDau(E, s) {
  const tat = xepMon(E); if (!tat.length) return { p: ["Em chưa được mở môn nào trong giáo trình, hoặc Chì chưa tải xong. Vào Giáo trình xem thử, vẫn trống thì nhắn anh chị."], muc: ["gt", "tin"] };
  const loc = tat.filter(m => s.includes(` ${bo(m.ten)} `)), ds = loc.length ? loc : tat, xong = ds.reduce((a, m) => a + m.xong, 0), tong = ds.reduce((a, m) => a + m.tong, 0);
  return { p: [xong ? `Em học xong **${xong}/${tong} buổi**, được ${Math.round(xong / tong * 100)}%.` : `Em chưa nộp đủ bài buổi nào trong ${tong} buổi. Bắt đầu từ buổi đầu nha.`], ul: ds.map(m => `**${m.ten}:** ${m.xong}/${m.tong} buổi${m.xong >= m.tong ? ", xong rồi" : m.dang ? `, đang ở ${m.dang[0].toLowerCase() + m.dang.slice(1)}` : ""}`), cuoi: "Mỗi buổi nộp 1 bài trên lớp, 1 bài về nhà thì tính là xong. Nộp đủ cả chuyên đề thì chuyên đề sau mới mở.", muc: ["buoi", "gt"] };
}
function traDiem(E, s) {
  const d = diemBai(E), cho = E.bai.filter(x => x.tt === "nop");
  if (/ (cham chua|chua cham|cham xong|bao gio cham|khi nao cham|lau cham|cham lau|cho cham|duoc cham) /.test(s)) return { p: [cho.length ? `Em có **${cho.length} bài đang chờ chấm:**` : "Em không có bài nào đang chờ chấm."], ul: cho.slice(0, 6).map(x => x.ten), cuoi: "Web không hẹn giờ trả bài. Anh chị chấm xong là điểm và nhận xét hiện ngay trong bài. Chờ lâu quá thì nhắn anh chị một câu.", muc: ["chua", "tin"] };
  if (!d.length) return { p: ["Em chưa có bài nào được chấm điểm." + (cho.length ? ` Đang có ${cho.length} bài chờ chấm.` : " Nộp bài đi, anh chị chấm rồi trả nhận xét trên web.")], muc: cho.length ? ["chua"] : ["nop"] };
  const nx = d.find(x => x.nx); return { p: [`Trung bình **${so(tb(d.slice(0, 5)))}/10** ở ${Math.min(5, d.length)} bài gần nhất:`], ul: d.slice(0, 5).map(x => `**${so(x.diem)}** · ${x.ten}`), cuoi: nx ? `Anh chị dặn ở bài ${nx.ten}: “${nx.nx.slice(0, 180)}${nx.nx.length > 180 ? "…" : ""}”` : "", muc: ["chua"] };
}
function traChuyenCan(E) {
  const d = E.dd; if (!d.co && !d.vang && !d.phep) return { p: ["Web chưa có buổi điểm danh nào của em. Em có đi học mà không thấy thì nhắn anh chị."], muc: ["tin"] };
  return { p: [`Tháng này em có mặt **${d.thang.co} buổi**, vắng **${d.thang.vang}**${d.thang.phep ? `, nghỉ có phép **${d.thang.phep}**` : ""}.`], ul: [`Từ đầu tới giờ: ${d.co} buổi có mặt, ${d.vang} buổi vắng${d.phep ? `, ${d.phep} buổi có phép` : ""}`, ...(d.ngayVang.length ? [`Các hôm vắng gần đây: ${d.ngayVang.map(ngan).join(", ")}`] : []), ...(d.lien >= 2 ? [`Đang vắng liền ${d.lien} buổi`] : [])], cuoi: "Thấy điểm danh sai thì nhắn anh chị sửa lại.", muc: ["tin"] };
}
function traHang(E) {
  const h = E.hang, x = E.xp; if (!h) return null; const con = h.ke ? h.ke.xp - h.xp : 0;
  return { p: [`Em đang hạng **${h.ma} · ${h.ten}**, ${so(h.xp)} XP.${h.ke ? ` Còn **${so(con)} XP** nữa lên hạng ${h.ke.ma}.` : " Đây là hạng cao nhất rồi."}`], ul: h.ke ? [`Nộp bài: +${x.baiTap} XP mỗi bài, khoảng ${Math.ceil(con / x.baiTap)} bài là đủ`, `Đi học: +${x.buoi} XP mỗi buổi`, `Bài từ 8 điểm: +${x.diemGioi} XP`, `Xong một buổi giáo trình: +${x.baiHoc} XP`] : [], muc: ["hang"] };
}
function ngayHoi(s, hom) { if (/ (hom nay|ban toi nay|chieu nay|sang nay|bua nay) /.test(s)) return hom; if (/ ngay kia /.test(s)) return cong(hom, 2); if (/ mai /.test(s)) return cong(hom, 1); const m = / thu ([2-7]|hai|ba|tu|nam|sau|bay) /.exec(s) || / (chu nhat) /.exec(s); if (!m) return ""; const t = { hai: 0, ba: 1, tu: 2, nam: 3, sau: 4, bay: 5, "chu nhat": 6 }[m[1]] ?? +m[1] - 2, h = THU.indexOf(thuCua(hom)); return cong(hom, (t - h + 7) % 7); }
function traLich(E, s) {
  const n = ngayHoi(s, E.hom), ten = n === E.hom ? "Hôm nay" : n ? `${hoa(TEN_THU[thuCua(n)])} ${ngan(n)}` : "";
  if (n && E.nghi.includes(n)) return { p: [`${ten} **lớp nghỉ**.`], cuoi: E.buoi ? buoiToi(E) : "", muc: ["lich"] };
  if (!n) return E.buoi ? { p: [buoiToi(E)], cuoi: mang(E.buoi) + (E.chon ? "" : " Em chưa chọn buổi đi học nên Chì lấy theo lịch cơ sở. Chọn ở thẻ Hôm nay của em thì web nhắc đúng giờ."), muc: E.chon ? ["lich"] : ["hn", "lich"] } : { p: ["Chì chưa thấy buổi học nào sắp tới."], muc: ["lich"] };
  const tat = E.tuan.filter(b => b.thu === thuCua(n)), ds = E.chon ? tat.filter(b => b.chon) : tat;
  if (!ds.length) return { p: [`${ten} ${E.chon && tat.length ? "không phải buổi em chọn đi học. Lớp vẫn mở, muốn học thêm thì nhắn anh chị." : "không có lớp" + (E.coso ? ` ở ${E.coso}` : "") + "."}`], cuoi: E.buoi ? buoiToi(E) : "", muc: ["lich"] };
  return { p: [`${ten} ${ds.length > 1 && !E.chon ? "lớp có các ca" : "em có"}:`], ul: ds.map(b => `Ca ${b.ca.toLowerCase()} **${b.gio}**, ${b.mon}, ${b.noi}`), cuoi: ds[0].mang ? mang(ds[0]) : "", muc: E.chon ? ["lich"] : ["hn", "lich"] };
}
const BUOC_HC = { gia: "đang chờ anh báo giá", tien: "anh đã báo giá, chờ em chuyển khoản", xacnhan: "em đã báo chuyển khoản, chờ anh kiểm tra", giao: "anh đã nhận tiền, chờ lớp mua về", xong: "đã trả tiền, đã nhận đồ" };
function traHoaCu(E) { return E.hc?.length ? { p: ["Đơn hoạ cụ của em:"], ul: E.hc.map(x => `Đợt mua **${ngan(x.dot)}**, ${x.mon} món, ${tien(x.tong)}: ${BUOC_HC[x.buoc]}`), muc: ["hc"] } : { p: ["Em chưa đặt đơn hoạ cụ nào."], cuoi: "Lớp mua thứ Bảy hoặc sáng thứ Hai, nhận đặt tới 21h hôm trước.", muc: ["hc"] }; }
function traTin(E) { const ds = [...(E.tin ? [`**${E.tin} tin nhắn** chưa đọc`] : []), ...(E.tb ? [`**${E.tb} thông báo** của lớp chưa đọc`] : [])]; return { p: [ds.length ? "Em có:" : "Em đọc hết tin nhắn và thông báo rồi."], ul: ds, muc: ["tin", "tb"] }; }
function traSai(E) { const s = haySai(E), nx = diemBai(E).concat(E.bai.filter(x => x.diem === null && x.nx)).find(x => x.nx); if (!s.length && !nx) return { p: ["Chưa có bài nào bị nhắc lỗi, hoặc anh chị chưa chấm. Nộp thêm bài để anh chị chỉ cho đúng chỗ."], muc: ["nop"] };
  return { p: [s.length ? `Em bị nhắc nhiều nhất về **${s[0][0].toLowerCase()}** (${s[0][1]} bài)${s[1] ? `, rồi tới ${s[1][0].toLowerCase()} (${s[1][1]} bài)` : ""}.` : "Chưa có lỗi nào lặp lại."], ul: nx ? [`Nhận xét gần nhất, bài ${nx.ten}: “${nx.nx.slice(0, 200)}${nx.nx.length > 200 ? "…" : ""}”`] : [], cuoi: "Sửa theo thứ tự: tỷ lệ và hình trước, sắc độ sau, chi tiết để cuối.", muc: ["chua", "buoi"] }; }
const traThi = E => ({ p: [E.thi?.con > 0 ? `Còn **${E.thi.con} ngày** tới mốc thi dự kiến ${ngan(E.thi.ngay)}/${E.thi.ngay.slice(0, 4)}${E.thi.ten ? ` của ${E.thi.ten}` : ""}.` : "Chì chưa có mốc thi của em. Em chọn trường thi trong Tài khoản nha."], cuoi: E.thi?.con > 0 ? "Đây là mốc dự kiến, ngày chính thức theo thông báo của trường." : "", muc: E.thi?.con > 0 ? ["thi", "diem"] : ["tk", "thi"] });
const traDo = E => { const a = tb(diemBai(E).slice(0, 5)); return { p: ["Chì không đoán đỗ hay trượt được. Nhìn vào số thì biết em đang ở đâu:"], ul: [a === null ? "Chưa có bài được chấm để tính" : `Bài gần đây trung bình **${so(a)}/10**, lớp đặt mục tiêu ${so(E.dich)}/10`, `Còn ${canLam(E).length} bài phải làm`, ...(E.thi?.con > 0 ? [`Còn ${E.thi.con} ngày tới mốc thi dự kiến`] : [])], cuoi: "Bấm Tính điểm thi, chọn trường rồi nhập điểm, web chỉ ra còn thiếu bao nhiêu và nâng môn nào.", muc: ["diem"] }; };
const traEm = E => ({ p: [`Em là **${E.ten}**.`], ul: [`Cơ sở: ${E.coso || "chưa xếp"}`, `Lớp vẽ: ${E.lop || "chưa xếp"}`, `Khối: ${E.khoi || "chưa chọn"}`, `Trường thi: ${E.truong || "chưa chọn"}`], cuoi: "Khối và trường thi em tự sửa trong Tài khoản. Cơ sở và lớp thì anh chị xếp, sai thì nhắn anh chị.", muc: ["tk"] });
const traNghiLop = E => { const n = E.nghi.filter(d => d >= E.hom).sort(); return { p: [n.length ? `Ngày lớp nghỉ đã báo: **${n.slice(0, 6).map(d => `${TEN_THU[thuCua(d)]} ${ngan(d)}`).join(", ")}**.` : "Chưa có ngày lớp nghỉ nào được báo, lớp học theo lịch bình thường."], cuoi: E.buoi ? buoiToi(E) : "", muc: ["lich", "tb"] }; };

// Câu hỏi về chính em. Thứ tự quan trọng: câu cụ thể đứng trước câu chung
const RIENG = [
  [/ (mau|giay|but|hoa cu|do|co ve) em (da )?(dat|mua)| em (dat|mua) (mau|giay|but|hoa cu|co)( \S+){0,3} (chua|bao gio|khi nao)| hoa cu( \S+){0,3} den dau| (don|tinh trang|den dau|mua chua|ve chua|co chua|bao gio co|lay duoc chua|xac nhan chua) .*(hoa cu|mau|giay|but)| (hoa cu|don hang|don) (cua em|em dat|em mua|den dau|mua chua|ve chua|co chua|the nao|bao gio)/, traHoaCu],
  [/ (hoc|lam|ve|giao trinh|lo trinh|qua trinh|tien trinh|chuong trinh)( \S+){0,4} den (dau|buoi|phan|bai|chuyen)| den dau (roi|r|vay)? ?$| con (bao nhieu|may) buoi (giao trinh|nua|hinh|mau)| (dang|hien) (hoc|o) (buoi|phan|bai|chuyen de) (may|nao|gi)| (bai|buoi|phan) (hoc )?(tiep theo|ke tiep)( cua em)?( la gi| la bai nao)? | (qua trinh|lo trinh|tien trinh)( hoc)?( cua)? em | hoc xong (may|bao nhieu) |(?<! di) hoc duoc (may|bao nhieu) (buoi|bai|phan)| giao trinh con (bao nhieu|may)/, traDenDau],
  [/ (hang may|hang gi|hang nao|rank may|rank gi|hang cua em|rank cua em|xp cua em|em (co )?bao nhieu xp|bao nhieu xp|con bao nhieu xp|thieu bao nhieu xp|bao gio (len|leo) (hang|rank)|dang (hang|rank)|len hang chua)/, traHang],
  [/ (vang|nghi) (may|bao nhieu)| di hoc (may|bao nhieu|day du|deu)| (may|bao nhieu) buoi (co mat|vang|nghi|di hoc)| chuyen can| (xem )?diem danh (cua )?em| em (duoc )?diem danh| hoc (may|bao nhieu) buoi (roi|thang)/, traChuyenCan],
  [/ (bao nhieu|may) ngay (nua )?(la |den |thi |nua)| bao gio (em )?thi | khi nao (em )?thi | (ngay|lich) thi cua em| con bao lau (nua )?(la |den )?thi/, traThi],
  [/ (do khong|dau khong|do duoc khong|dau duoc khong|co do|co dau|kha nang do|du diem (do|dau)|trung tuyen)/, traDo],
  [/ (loi (hay|gi|nao)|hay (sai|mac loi|bi)|sai (o dau|cho nao|gi)|yeu (o|phan|cho|mon)|diem yeu|can (cai thien|sua)|kem (o|phan|mon)|chua dat (cai )?(gi|o dau|cho nao)) /, traSai],
  [/ (cham chua|chua cham|cham xong|bao gio cham|khi nao cham|lau cham|cham lau|cho cham|duoc cham) | diem (bai |cua |trung binh|gan day|so )?(cua )?em| em (duoc )?(may|bao nhieu) diem| (may|bao nhieu) diem | diem (trung binh|gan day)| (anh chi|thay) nhan xet (gi|the nao)| nhan xet (moi|gan) | nhan xet cua em /, traDiem],
  [/ (lop|mai|hom nay|tet|le|cuoi tuan|chu nhat|thu \S+)( \S+){0,2} (co )?nghi (khong|hoc khong|tet|le|den)| (?<!em )lop (co |duoc |minh )?nghi (?!hoc bu)| (lich|bao gio|khi nao|ngay nao)( \S+){0,2} nghi| nghi (tet|le) (khi|bao|den|may)| bao gio (di )?hoc lai/, traNghiLop],
  [/ (hom nay|ban toi nay|chieu nay|sang nay|mai|ngay kia|thu ([2-7]|hai|ba|tu|nam|sau|bay)|chu nhat)( \S+){0,4} (hoc|lop|buoi|ca|day)( |$)| (may gio) (hoc|vao|tan|bat dau|ket thuc|den lop)| (hoc|vao lop|tan) (luc )?may gio| buoi (den|sau|hoc (den|sau|tiep)|ban toi)| khi nao (em )?(hoc|den lop|di hoc)| (mang|chuan bi|can mang|cam) (theo )?(gi|do gi|nhung gi)| (mang|cam) gi di/, traLich],
  [/ (tin nhan|thong bao) (moi|chua doc|nao)| (co|ai) (gi moi|nhan( tin)? (gi|cho em)|tin (gi )?moi)| co (tin|thong bao) (nhan )?(gi|nao|moi)/, traTin],
  [/ (thong tin (cua )?em|em (hoc|o) (lop|co so) (nao|gi)|em la ai|truong thi cua em|em thi truong (nao|gi)|em hoc khoi (nao|gi))/, traEm],
  [/ (con|no|thieu|chua nop|chua lam|chua ve)( \S+){0,2} (may|bao nhieu|nhung|gi|nao)? ?bai( |$)| bai( tap| ve| ve nha)?( nao| gi)?( em)? (chua nop|chua lam|chua ve|qua han|sap het han|sap den han|can lam|can nop|phai nop|con lai|con thieu|con no)| bai (tap|ve nha) (nao|gi|moi|tuan|hom|cua em|la gi)| (co|nhung) bai( tap| ve nha)? (nao|gi|moi|ve nha)?| han nop/, traBai],
  [/ (can|phai|nen|se|bay gio|tiep theo|gio|hom nay|ban toi nay|truoc tien|dau tien)( \S+){0,3} (lam|ve|hoc) (gi|nhung gi|viec gi|bai nao|bai gi|cai gi)| (viec|bai)( \S+){0,2} (can lam|phai lam|con thieu|con no|chua lam|chua nop)| con (no|thieu) (gi|bai|may|bao nhieu)| con (may|bao nhieu) bai| no (may|bao nhieu|bai)| (co )?(con )?(bai|viec) (gi|nao) (khong|chua|can|phai)| chua nop (bai )?(gi|nao)| nhiem vu| lam gi (truoc|tiep|bay gio|day|gio)| em can gi| bat dau tu dau/, traViec],
  [/ (tinh hinh|tinh trang)| (hoc|ve|tap)( tap| hanh)?( cua)?( em)?( dao nay| gan day)? (the nao|ra sao|sao roi|on khong|co on|tot khong|co tot)| tien (do|bo)| danh gia| tong ket| em (dang )?(the nao|ra sao|sao roi)| ket qua hoc|(?<! lich) hoc cua em| cham hoc khong/, traTinhHinh],
];

/* ---------- Cách dùng web ---------- [luật, { p, ul, cuoi, muc }] ---------- */
const CACH = [
  ["nopthi", / (nop|gui)( \S+){0,3} thi thu| thi thu( \S+){0,4} (nop|gui)( |$)/, { p: ["Nộp ngay trong phòng thi:"], ol: ["Vẽ xong hoặc hết giờ, bấm **Chụp bài và nộp**, chọn tối đa 3 ảnh", "Xem lại ảnh rồi bấm **Nộp bài này**, ảnh vào thẳng Drive của lớp", "Mất mạng thì ảnh vẫn giữ, có mạng bấm **Gửi lại**"], muc: ["de"] }],
  ["diemthithu", / (diem|ket qua|cham|may diem)( \S+){0,4} thi thu| thi thu( \S+){0,5} (diem|ket qua|cham)( |$)/, { p: ["Ở đầu trang Đề thi có phần **Bài thi thử của em**: điểm, nhận xét và nút **Xem bài chữa** nằm cạnh từng bài. Chưa chấm thì hiện **Chờ chữa**."], muc: ["de"] }],
  ["thoatthi", / (thoat|tai lai|mat mang|tat|roi)( \S+){0,6} thi( thu)?( |$)| thi thu( \S+){0,4} (thoat|tai lai|mat mang|tat)( |$)/, { p: ["Đồng hồ vẫn chạy như thi thật, không dừng giữa chừng. Em mở lại trang Đề thi, bấm **Vào tiếp** ở trên cùng là về đúng đề đang làm."], muc: ["de"] }],
  ["thoigianthi", / (thi|lam bai)( \S+){0,5} (bao nhieu phut|may phut|may tieng|bao lau|may bai)( |$)| (thoi gian|bao lau)( \S+){0,3} (lam bai|bai thi)/, { p: ["Mỗi trường một khác, vài trường hay thi:"], ul: ["Kiến trúc Hà Nội: hình hoạ và màu khối H 240 phút, tượng khối V 210 phút, Mỹ thuật 2 là 150 phút", "Mỹ thuật Công nghiệp: mỗi bài 240 phút", "Xây dựng: hai bài, mỗi bài 120 phút", "SIS: hình hoạ 90 phút, bố cục màu 150 phút"], cuoi: "Đây là mức năm 2026. Trường khác thì chọn trường ở trang Đề thi, số phút hiện ngay trên nút.", muc: ["de"] }],
  ["thithu", / (thi thu|luyen de|boc de|vao phong thi|phong thi)( |$)/, { p: ["Thi thử nằm ở trang Đề thi:"], ol: ["Chọn trường và khối em thi", "Ở khung **Thi thử như thi thật**, chọn môn rồi bấm **Bốc đề và bắt đầu**", "Đồng hồ chạy đúng số phút của trường, hết giờ thì chụp bài nộp luôn"], cuoi: "Anh chị lên lịch thi chung thì đợt thi hiện ở đầu trang, phòng mở trước 15 phút.", muc: ["de"] }],
  ["loinop", / (nop|gui|tai|up|dang)( \S+){0,3} (khong duoc|bi loi|loi|that bai|khong len|quay mai|mai khong|khong xong)| (loi|khong) (nop|gui|tai|up) (duoc )?(bai|anh)/, { p: ["Ảnh em đã chọn web vẫn giữ, không cần chụp lại."], ol: ["Có mạng rồi thì bấm **Gửi lại**", "Thấy nút **Ảnh đã gửi · bấm để ghi nhận** thì bấm vào nút đó", "Đang mở web trong Zalo hay Messenger thì mở lại bằng Chrome hoặc Safari", "Vẫn không được thì chụp màn hình nhắn anh chị"], muc: ["nop", "tin"] }],
  ["nopnham", / (nop|gui) (nham|sai|lon)| (xoa|sua|doi|thay|go)( \S+){0,2} (bai|anh) (da |vua |moi )?(nop|gui)| (xoa|huy) bai nop/, { p: ["Bài đã nộp thì em không tự xoá được."], ol: ["Mở đúng bài đó, bấm **Gửi thêm ảnh** rồi gửi ảnh đúng", "Nhắn anh chị bỏ ảnh nhầm"], muc: ["nop", "tin"] }],
  ["nopmuon", / (nop|gui)( \S+){0,2} (muon|tre|bu|qua han|het han)| (qua han|het han|tre han|muon han)( \S+){0,3} (nop|duoc khong|con)/, { p: ["Quá hạn vẫn nộp được, và vẫn được cộng XP. Nộp xong nhắn anh chị một câu."], muc: ["nop"] }],
  ["mayanh", / (toi da|duoc) (may|bao nhieu) (anh|tam|hinh)| (may|bao nhieu) (anh|tam|hinh)( \S+){0,3} (nop|gui|bai|toi da)| (nop|gui) nhieu (anh|hinh)/, { p: ["Mỗi lần gửi tối đa **3 ảnh**. Chụp thẳng, đủ sáng, thấy hết tờ giấy. Cần thêm thì bấm Gửi thêm ảnh."], muc: ["nop"] }],
  ["riengtu", / (ai|ban khac|nguoi khac|moi nguoi|ca lop)( \S+){0,3} (xem|thay|nhin)( \S+){0,3} (bai|diem|cua em)| (bai|diem)( \S+){0,3} (cong khai|rieng tu|ai thay|ai xem)/, { p: ["Bài nộp, điểm, nhận xét và điểm danh chỉ có em với anh chị xem được. Bài được anh chị chọn lên Bài vẽ nổi bật thì ai vào web cũng thấy."], muc: ["tk"] }],
  ["lamlai", / (lam lai|ve lai|nop lai|tra bai|bi tra|yeu cau sua)( |$)/, { p: ["Bài bị trả là chưa đạt một trong ba: hình cơ bản, sắc độ, tổng thể."], ol: ["Mở bài đó, đọc nhận xét, xem hình anh chị chữa nếu có", "Vẽ lại đúng chỗ được nhắc, không cần vẽ lại cả bài khi lỗi nhỏ", "Bấm **Nộp lại bằng ảnh mới**"], muc: ["chua"] }],
  ["nopbai", / (nop|gui|dang)( \S+){0,2} bai( \S+){0,3} (the nao|sao|kieu gi|cach nao|nhu nao)| (cach|huong dan|lam sao|chi em|bay em)( de| cach)? (nop|gui)( bai)?/, { p: ["Nộp bài có 3 bước:"], ol: ["Ở Tổng quan bấm **Nộp bài**, chọn đúng tên bài", "Chụp hoặc chọn tối đa 3 ảnh, thấy hết tờ giấy, đủ sáng", "Bấm **Gửi bài**, hiện **Đã nộp ✓** là xong"], muc: ["nop"] }],
  ["baichua", / (xem|co)( \S+){0,2} (bai chua|hinh chua|anh chua|chua tren anh|bai da chua)| (anh chi|thay)( \S+){0,2} chua (bai )?(o dau|the nao)/, { p: ["Vào Bài đã chấm, nhận xét nằm ngay dưới tên bài. Bài nào anh chị vẽ chữa lên ảnh thì có nút xem hình chữa."], muc: ["chua"] }],
  ["album", / (album|anh cu|bai cu|bai truoc day|xem lai bai)( |$)/, { p: ["Album giữ ảnh những lần em nộp, xếp mới nhất trước, để so bài cũ với bài mới."], muc: ["al", "chua"] }],
  ["quenmk", / (quen|mat) mat khau/, { p: ["Ở trang đăng nhập bấm **Quên mật khẩu?**, web gửi thư vào Gmail của em để đặt lại. Không thấy thì xem Thư rác. Nhanh hơn thì bấm **Vào bằng Google**, chọn đúng Gmail đã đăng ký."], muc: ["tk"] }],
  ["doimk", / (doi|dat|sua|thay)( lai)? (mat khau)/, { p: ["Đổi mật khẩu:"], ol: ["Vào Tài khoản, kéo xuống **Cài đặt**", "Bấm **Đổi mật khẩu**, web gửi thư vào Gmail của em", "Mở thư, bấm link, gõ mật khẩu mới từ 6 ký tự. Không thấy thư thì xem Thư rác"], muc: ["tk"] }],
  ["google", / (noi|lien ket|dang nhap|vao)( \S+){0,2} (google|gmail|gg)/, { p: ["Vào Tài khoản, phần **Cài đặt**, dòng Google, bấm **Nối Google** và chọn đúng Gmail đang dùng. Lần sau vào một chạm, không cần mật khẩu."], muc: ["tk"] }],
  ["anhdd", / (doi|thay|sua|dat|them|bo)( \S+){0,2} (anh dai dien|anh dai|anh cua em|anh tai khoan|anh ho so)/, { p: ["Vào Tài khoản, bấm **Đổi ảnh** dưới ảnh tròn, chọn ảnh trong máy là xong."], muc: ["tk"] }],
  ["doiten", / (doi|sua|sai)( \S+){0,2} ten| ten (cua )?em (bi )?sai/, { p: ["Vào Tài khoản, bấm **Tên bị sai? Xin đổi họ tên**, gõ tên đúng rồi gửi. Anh chị duyệt xong thì tên mới hiện."], muc: ["tk"] }],
  ["suatt", / (doi|sua|chon|them|cap nhat|dien|chuyen)( \S+){0,2} (so dien thoai|ngay sinh|truong|khoi|nganh|thong tin)/, { p: ["Vào Tài khoản, bấm **Sửa thông tin**: đổi được ngày sinh, số điện thoại, khối học, trường thi. Nhớ bấm Lưu thay đổi."], muc: ["tk"] }],
  ["doilop", / (doi|chuyen|sua)( \S+){0,2} (co so|lop|ca hoc|ca|lich hoc|buoi hoc)( |$)/, { p: ["Cơ sở và lớp do anh chị xếp, em nhắn anh chị để đổi. Còn chọn buổi mình đi học thì em tự làm ở thẻ **Hôm nay của em** trong Tổng quan."], muc: ["hn", "tin"] }],
  ["tatTB", / (tat|chan|khong muon)( \S+){0,2} (thong bao|nhac)/, { p: ["Tắt trong cài đặt thông báo của trình duyệt hoặc của điện thoại, tìm tên web lớp rồi tắt."], muc: ["tk"] }],
  ["batTB", / (bat|mo|nhan|khong nhan duoc|khong co|khong thay)( \S+){0,2} (thong bao|nhac)( |$)/, { p: ["Vào Tài khoản, phần **Cài đặt**, bấm **Bật thông báo**. Web nhắc nộp bài, lịch học và số ngày còn lại."], ul: ["iPhone: bấm Chia sẻ, chọn Thêm vào Màn hình chính, mở web từ biểu tượng đó rồi mới bật được", "Lỡ bấm chặn thì vào cài đặt trình duyệt cho phép lại"], muc: ["tk"] }],
  ["dangxuat", / (dang xuat|thoat tai khoan|doi tai khoan khac|thoat ra)/, { p: ["Vào Tài khoản, bấm **Đăng xuất**."], muc: ["tk"] }],
  ["caiweb", / (cai|tai|them|tao)( \S+){0,3} (web|ung dung|man hinh|loi tat|bieu tuong|ve may|ve dien thoai)/, { p: ["Vào Tài khoản, thẻ **Mở lớp từ màn hình chính**, bấm nút tạo lối tắt và làm theo hướng dẫn. Xong là có biểu tượng như ứng dụng."], muc: ["tk"] }],
  ["xinnghi", / (xin|bao|muon) nghi| (hom nay|mai|ban toi nay|thu \S+)( \S+){0,3} (em nghi|nghi duoc|xin nghi|khong di|khong den)| em (bi |dang )?(om|sot|benh)( |$)| em ban (viec|hoc|roi|nen|khong)/, { p: ["Nghỉ hôm nay: ở Tổng quan, thẻ **Hôm nay của em**, bấm **Hôm nay em nghỉ**.", "Nghỉ hôm khác hoặc nghỉ dài thì nhắn anh chị lý do và ngày học lại."], muc: ["hn", "tin"] }],
  ["hocbu", / (hoc bu|bu buoi|di bu|hoc them buoi|hoc them ca)( |$)/, { p: ["Nhắn anh chị buổi em muốn học bù. Tới buổi đó anh chị điểm danh là học bù cho em."], muc: ["tin", "lich"] }],
  ["chonbuoi", / (chon|dat)( \S+){0,2} (buoi|lich)( \S+){0,2}( di hoc| nhac)?| nhac( em)? (gio|di) hoc/, { p: ["Ở Tổng quan, thẻ **Hôm nay của em**, bấm **Chọn buổi em đi học**. Chọn một lần, web nhắc đúng giờ và đồ cần mang."], muc: ["hn"] }],
  ["khoa", / (khoa|bi khoa|khong mo duoc|chua mo|mo khoa)( \S+){0,3} (chuyen de|buoi|bai|phan|giao trinh)| (chuyen de|buoi|bai|phan)( \S+){0,3} (bi khoa|khong mo|chua mo|khoa lai)| (hoc|len) (chuyen de|phan) (sau|tiep|moi)/, { p: ["Mỗi buổi nộp 1 bài trên lớp và 1 bài về nhà. Nộp đủ bài của chuyên đề này thì chuyên đề sau tự mở."], cuoi: "Nộp đủ rồi mà vẫn khoá thì tải lại trang, chưa được thì nhắn anh chị.", muc: ["buoi", "tin"] }],
  ["huydon", / (huy|bo|bo bot|sua|doi)( \S+){0,2} (don|hoa cu)| huy (dat|mua)| (dat|mua) (nham|sai|thua)/, { p: ["Chưa hết hạn đặt thì ở thẻ **Hoạ cụ** trong Tổng quan có nút **Sửa đơn** và **Huỷ**. Đã trả tiền rồi thì nhắn anh chị."], muc: ["hc", "tin"] }],
  ["tratien", / (tra tien|chuyen khoan|thanh toan|ma qr|so tai khoan)( \S+){0,4}/, { p: ["Đặt hoạ cụ xong, chờ anh báo giá rồi mới chuyển khoản."], ol: ["Vào Hoạ cụ, bấm **Mã QR, trả tiền**", "Quét mã, kiểm tra đúng tên người nhận", "Chuyển xong bấm **Em đã chuyển khoản**, anh kiểm tra rồi báo lại"], cuoi: "Còn học phí thì hỏi thẳng anh chị.", muc: ["hc", "tin"] }],
  ["dathc", / (dat|mua|dang ky)( \S+){0,3} (hoa cu|do ve|dung cu|mau|giay|but|co ve|co|bang ve|tay)( \S+){0,3} (the nao|sao|kieu gi|cach|o dau|duoc khong|khi nao|bao gio)?| cach dat (hoa cu|don)/, { p: ["Lớp không bán sẵn, em đặt trước rồi lớp mua hộ:"], ol: ["Vào Đặt hoạ cụ, chọn món và số lượng, bấm gửi", "Anh báo giá trong Trao đổi, em chuyển khoản", "Lớp mua thứ Bảy hoặc sáng thứ Hai, nhận đặt tới 21h hôm trước"], muc: ["hc"] }],
  ["xp", / (kiem|cay|duoc|cong|tang) (xp|diem kinh nghiem)| (len|leo|cay|tang) (hang|rank)| cach (len|tinh) (hang|rank|xp)| xp la gi/, E => ({ p: ["XP tính theo độ chăm:"], ul: E.xp ? [`Đi học: **+${E.xp.buoi}** mỗi buổi`, `Nộp bài: **+${E.xp.baiTap}** mỗi bài`, `Bài từ 8 điểm: **+${E.xp.diemGioi}**`, `Xong một buổi giáo trình: **+${E.xp.baiHoc}**`, ...(E.xp.dangWeb ? [`Bài được anh chị đăng lên web: **+${E.xp.dangWeb}**`] : [])] : [], cuoi: E.hang ? `Em đang có ${so(E.hang.xp)} XP, hạng ${E.hang.ma}.` : "", muc: ["hang"] })],
  ["huyhieu", / (thanh tuu|huy hieu)/, { p: ["Huy hiệu mở theo số bài em nộp ở từng mảng: màu, hình hoạ, bố cục, và độ chăm đi học. Bấm vào Hạng của em để xem còn thiếu bao nhiêu."], muc: ["hang"] }],
  ["nen", / (nen sang|nen (ban )?toi|nen den|nen trang|giao dien|che do (sang|ban toi|toi)|dark mode|light mode|choi mat|doi mau web|mau nen)| (web|trang|man hinh) (ban toi|den|sang) qua|( doi)( \S+){0,2} (mau trang|mau den|sang mau)/, { p: ["Vào Tài khoản, phần **Cài đặt**, dòng **Giao diện**, chọn Sáng hoặc Tối."], muc: ["tk"] }],
  ["webloi", / (web|trang|man hinh)( \S+){0,3} (loi|trang xoa|trang tinh|den xi|cham|lag|do|dung (im|hinh|yen)|bi dung|khong (vao|mo|chay|tai|len|hien))| (khong|chua) (vao|mo|tai) (duoc )?(web|trang)|^(?!.* (ve|bai|hinh|anh) ).* bi (loi|lag|van ra|treo)( |$)/, { p: ["Thử lần lượt:"], ol: ["Kiểm tra mạng rồi tải lại trang", "Mở bằng Chrome hoặc Safari, đừng mở trong Zalo, Messenger", "Đăng xuất rồi vào lại", "Vẫn lỗi thì chụp màn hình nhắn anh chị"], muc: ["tin"] }],
  ["nhantin", / (nhan|hoi|lien he|goi|noi)( \S+){0,2} (anh chi|anh binh|thay|co giao|giao vien)( \S+){0,3} (the nao|sao|o dau|kieu gi|cach|duoc khong)| cach nhan tin/, { p: ["Vào Trao đổi, mục nhắn tin, gõ câu hỏi rồi gửi. Anh chị trả lời thì web hiện số đỏ ở nút Trao đổi."], muc: ["tin"] }],
  ["tinhdiem", / (tinh diem|xet diem)( \S+){0,3} (the nao|sao|cach|kieu gi)| cach tinh diem/, { p: ["Vào Tính điểm thi, chọn trường và ngành, nhập điểm từng môn. Web cộng theo công thức của trường đó và chỉ ra còn thiếu bao nhiêu."], muc: ["diem"] }],
  ["dethi", / (tai|luu|xem|in)( \S+){0,2} (de thi|de cu)/, { p: ["Vào Đề thi các năm, chọn trường rồi chọn năm."], muc: ["de"] }],
  ["baohong", / (het|thieu|hong|gay|chay|vo)( \S+){0,3} (do dung|gia ve|bang ve|den|quat|ghe|nuoc|giay o lop|do o lop|do lop)| (den|quat|ghe|gia ve|dieu hoa|o dien)( \S+){0,3} (hong|gay|chay|vo)( |$)| bao (hong|thieu|su co)/, { p: ["Vào mục trực nhật, báo thiếu đồ, bấm **Báo thiếu đồ / sự cố**, ghi món và cơ sở rồi gửi. Có ảnh thì kèm ảnh."], muc: ["tn"] }],
  ["chi", / (chi|em|ban|may) (lam duoc gi|biet lam gi|giup (duoc )?gi|tra loi duoc gi|co the lam gi)| hoi (duoc )?(gi|nhung gi)( |$)| huong dan (su dung|dung) web| dung web (the nao|sao)/, { p: ["Em hỏi Chì được mấy chuyện này:"], ul: ["**Tình hình của em:** cần làm gì, học tới đâu, điểm bao nhiêu, vắng mấy buổi, hạng mấy", "**Lịch:** hôm nay có học không, mang gì, khi nào lớp nghỉ", "**Cách dùng web:** nộp bài, đổi mật khẩu, đặt hoạ cụ, bật thông báo", "**Tìm mục:** gõ tên mục kèm chữ “ở đâu”"], muc: [] }],
];

const RI = s => RIENG.find(([re]) => re.test(s)), CA = s => CACH.find(([, re]) => re.test(s)), TEN = Object.fromEntries(RIENG.map(([, f]) => [f.name, f]));
// Theo luật: câu cách làm được ưu tiên, trừ khi hỏi đúng chuyện của mình
function theoLuat(s) {
  if (/ (loai nao|hang nao|nao tot|tot nhat|nen mua|can mua) /.test(s)) return null;   // hỏi nên mua loại gì: để phần tư vấn hoạ cụ trả lời
  const r = RI(s), c = CA(s); if (!r && !c) return null;
  const cuaMinh = / (cua em|em dang|em con|em duoc may|em bi|em co|chua|roi|may|bao nhieu|bao gio) /.test(s), hoiCach = / (the nao|sao|kieu gi|cach|cach nao|huong dan|lam sao|o dau|duoc khong|nhu nao) /.test(s);
  return c && (!r || !(cuaMinh && !hoiCach)) ? c[0] : r[1].name;
}
// Theo câu mẫu: câu nào giống nhất thì lấy ý của câu đó (từ hiếm nặng hơn từ hay gặp). Dạy thêm cho Chì: thêm câu vào cau-mau.js
const dac = s => { const w = s.trim().split(" "); return [...new Set([...w, ...w.slice(1).map((x, i) => w[i] + "_" + x)])]; };
const KHO = CAU_MAU.flatMap(([ma, ds]) => ds.split("|").map(q => ({ ma, q, s: chuan(q), t: new Set(dac(chuan(q))) }))), DEM = {};
KHO.forEach(x => x.t.forEach(t => { DEM[t] = (DEM[t] || 0) + 1; }));
const DEM_CHU = new Set("thi sao the voi va a nhi ma cho duoc co la gi em nao khong vay roi cua o de di moi xem muon".split(" "));   // chữ câu nào cũng có, gần như không nói lên ý
const nang = t => Math.log((KHO.length + 1) / ((DEM[t] || 0) + .5)) ** 2 * (t.split("_").every(x => DEM_CHU.has(x)) ? .3 : 1), dai = t => Math.sqrt([...t].reduce((n, x) => n + nang(x), 0));
KHO.forEach(x => { x.d = dai(x.t); });
function giong(s) {
  const t = dac(s), d = dai(t) || 1, ds = KHO.map(x => ({ x, n: t.reduce((a, y) => a + (x.t.has(y) ? nang(y) : 0), 0) / (d * x.d) })).filter(y => y.n > .12).sort((a, b) => b.n - a.n).slice(0, 8);
  const gop = {}; ds.slice(0, 5).forEach(({ x, n }) => { gop[x.ma] = (gop[x.ma] || 0) + n * n; }); const ma = Object.entries(gop).sort((a, b) => b[1] - a[1])[0]?.[0];
  return { ma, n: ma === undefined ? 0 : ds.find(y => y.x.ma === ma).n, ds };
}
// Mã của ý học viên đang hỏi, "" khi Chì không biết. Mã bắt đầu bằng "tra" là chuyện của chính em, còn lại là cách dùng web
export function hieu(q) {
  const s = chuan(q), y = KHO.find(x => x.s === s); if (y) return { ma: y.ma, chac: true };
  if (s.trim().length < 3 || / (met|chan|nan|buon|ap luc|stress|luoi)( |$)/.test(s) && !/ (nghi|bai|diem|web|lop) /.test(s)) return { ma: "", chac: false }; const g = giong(s); if (g.n >= .72) return { ma: g.ma, chac: true };
  const l = theoLuat(s); if (l) return { ma: l, chac: true }; return { ma: g.n >= .32 ? g.ma : "", chac: g.n >= .5 };
}
export const yDinh = q => hieu(q).ma;
export function traLoiEm(q, E) {
  const ma = yDinh(q); if (!ma) return null;
  if (TEN[ma]) return E?.sanSang ? TEN[ma](E, chuan(q)) : CHO;
  const n = CACH.find(x => x[0] === ma)[2]; return typeof n === "function" ? n(E || {}) : n;
}
// Không chắc thì đưa vài câu gần nhất để em bấm
export function goiYGan(q) { const co = new Set(); return giong(chuan(q)).ds.filter(({ x, n }) => x.ma && n > .2 && !co.has(x.ma) && co.add(x.ma)).slice(0, 3).map(({ x }) => CAU_CHUAN[x.ma] || x.q); }
// Bản tóm tắt cách dùng web cho AI đọc (không có số liệu của ai)
export const huongDanWeb = () => CACH.filter(x => typeof x[2] !== "function" && x[0] !== "chi").map(([ma, , a]) => `[${CAU_CHUAN[ma]}] ${[...(a.p || []), ...(a.ol || []).map((x, i) => `${i + 1}) ${x}`), ...(a.ul || []), a.cuoi || ""].join(" ")}`).join("\n").replace(/\*\*/g, "");
// Câu chào đầu khung chat: nói luôn việc gấp nhất
export function chaoEm(E) { if (!E?.sanSang || E.tamNghi) return ""; const v = viecCua(E), d = E.chon && E.buoi?.n === 0 ? `Hôm nay em có buổi ${E.buoi.mon} lúc ${String(E.buoi.gio).split(/[–-]/)[0]}. ` : ""; return d + (v.length ? `Em còn ${v.length} việc, làm trước: ${v[0].chu}.` : d ? "" : "Em không nợ bài nào."); }
