// QUẢN GIA LỚP: quản lý nhắn Bé Chì như nói chuyện, web hiểu câu rồi hiện thẻ "sẽ làm gì", bấm Làm luôn mới lưu.
// Hiểu câu bằng luật ngay trên máy, không cần AI. Không đụng tới lương, học phí, duyệt tài khoản.
const THU = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"], TEN_THU = { T2: "thứ Hai", T3: "thứ Ba", T4: "thứ Tư", T5: "thứ Năm", T6: "thứ Sáu", T7: "thứ Bảy", CN: "Chủ nhật" }, TEN_CA = { sang: "sáng", chieu: "chiều", toi: "tối" };
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const bo = s => String(s || "").normalize("NFC").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
const cong = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10), thuCua = iso => THU[(new Date(iso + "T00:00:00Z").getUTCDay() + 6) % 7];
const ngan = iso => `${+iso.slice(8)}/${+iso.slice(5, 7)}`, hoa = s => s[0].toUpperCase() + s.slice(1);
export const tenBuoi = (b, hom) => `${TEN_CA[b.ca]} ${b.ngay === hom ? "nay" : TEN_THU[thuCua(b.ngay)]} ${ngan(b.ngay)}, ${b.coSo}`;
const tenNgay = (n, hom) => n === hom ? `hôm nay ${ngan(n)}` : `${TEN_THU[thuCua(n)]} ${ngan(n)}`, goi = ten => String(ten).trim().split(/\s+/).pop(), ke = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " và " + a.at(-1);

/* ---------- Đọc câu ---------- */
// Tên người thay bằng #số, "tôi" thay bằng #t, để luật bên dưới không phải biết tên ai
const DE_NHAM = new Set(["an", "truong", "tu", "mai", "nam", "ba", "thu", "toan", "hoa", "hien", "sang", "thay", "binh", "ha", "huong", "phuc", "dan", "son", "hai", "bao", "chi", "tam"]);
function tachCau(cau, gv, hv, toi) {
  const coDau = bo(cau) !== cau.normalize("NFC").toLowerCase(), tu = cau.normalize("NFC").replace(/([/:.,;!?()])/g, " $1 ").trim().split(/\s+/).map(x => ({ g: x.toLowerCase(), k: bo(x), hoa: /^\p{Lu}/u.test(x) }));
  // cơ sở trước, để "Bình Phú" không thành người tên Bình
  const ra = []; let coSo = ""; for (let i = 0; i < tu.length; i++) { const hai = tu[i].k + " " + (tu[i + 1]?.k || ""); if (hai === "binh phu" || /^(bp|cs1)$/.test(tu[i].k)) { coSo = coSo && coSo !== "Bình Phú" ? "hai" : "Bình Phú"; if (hai === "binh phu") i++; } else if (hai === "kim quan" || /^(kq|cs2)$/.test(tu[i].k)) { coSo = coSo && coSo !== "Kim Quan" ? "hai" : "Kim Quan"; if (hai === "kim quan") i++; } else ra.push(tu[i]); }
  ra.forEach((t, i) => { t.ro = t.hoa && i > 0 || /^(day|nghi|xin|ban|thay)$/.test(ra[i + 1]?.k || "") || /^(thay|ho|cho|doi|sang|bang|va)$/.test(ra[i - 1]?.k || "") && !/^nao$/.test(ra[i + 1]?.k || ""); });   // tên trùng với từ thường (trường, an, mai…) phải viết hoa hoặc đứng cạnh chữ dạy, nghỉ, thay
  const giong = (t, n) => t.k === n.k && (coDau ? t.g === n.g || t.g === t.k && t.hoa : true) && (t.ro || t.hoa || !DE_NHAM.has(t.k)), ai = [], laGv = gv.map(p => ({ ...p, loai: "gv" })), nguoi = [...laGv, ...hv.map(p => ({ ...p, loai: "hv" }))].map(p => ({ p, n: String(p.ten).normalize("NFC").split(/\s+/).map(x => ({ g: x.toLowerCase(), k: bo(x) })) }));
  for (let i = 0; i < ra.length; i++) {
    // khớp dài nhất kết thúc ở từ này: "Kiều Huyền Linh" hơn "Linh". Học viên phải gọi từ hai chữ trở lên, hoặc có "em", "bạn" đứng trước
    let hon = 0, ds = []; for (const { p, n } of nguoi) { let d = 0; while (d < n.length && d <= i && giong(ra[i - d], n[n.length - 1 - d]) && !ra[i - d].x) d++; const emBan = /^(em|ban|hv|hs|vien)$/.test(ra[i - d]?.k || ""); if (p.loai === "hv" && d < 2 && !emBan) d = 0; if (d && p.loai === "gv" && /^(em|ban)$/.test(ra[i - d]?.k || "") && d === 1) d = 0; if (d > hon) { hon = d; ds = [p]; } else if (d && d === hon) ds.push(p); }
    if (hon) { ra.splice(i - hon + 1, hon, { k: "#" + ai.length, g: "", x: 1 }); ai.push(ds); i -= hon - 1; }
  }
  ra.forEach((t, i) => { if (t.x) return; if (t.g === "nghĩ") { t.k = "nghix"; return; } const sau = ra[i + 1]?.k || "", tr = ra[i - 1]?.k || "", gioSau = /^(nay|mai|hom|ngay|cn|chu|thu|t[2-7]|kia|qua|\d+)$/.test(sau), gioTr = /^(ca|buoi|cac|moi|hang)$/.test(tr);
    if (t.g === "tối" || (t.g === "toi" && !coDau && (gioSau || gioTr))) t.k = "@toi"; else if (t.g === "sáng" || (t.g === "sang" && !coDau && (gioSau || gioTr))) t.k = "@sang"; else if (t.k === "chieu") t.k = "@chieu"; else if (t.k === "toi" || t.k === "minh" || (t.k === "anh" && /^(nghi|ban|khong|di|om)$/.test(sau))) t.k = "#t"; });
  const s = " " + ra.map(t => t.k).join(" ") + " "; return { s, coSo: coSo === "hai" ? "" : coSo, haiCS: coSo === "hai", ca: /@(toi|sang|chieu)/.exec(s)?.[1] || "", ai: k => k === "t" ? [{ id: toi, ten: gv.find(g => g.id === toi)?.ten || "Anh", loai: "gv" }] : ai[+k], n: ai.length };
}
export function docNgay(s, hom) { // s: câu đã bỏ dấu, bỏ tên; trả "" khi không thấy ngày
  let m; const dung = (d, t, y) => { const n = `${y}-${String(t).padStart(2, "0")}-${String(d).padStart(2, "0")}`; return Number.isFinite(Date.parse(n)) && new Date(n).getUTCDate() === +d ? n : ""; }, y = +hom.slice(0, 4), t = +hom.slice(5, 7);
  if ((m = /(?:^| )(\d{1,2}) ?[/-] ?(\d{1,2})(?: ?[/-] ?(\d{4}))?(?= |$)/.exec(s)) || (m = / ngay (\d{1,2}) thang (\d{1,2})/.exec(s))) { let n = dung(m[1], m[2], m[3] || y); if (n && !m[3] && n < cong(hom, -60)) n = dung(m[1], m[2], y + 1); return n; }
  if ((m = / ngay (\d{1,2})(?= |$)/.exec(s))) { const n = dung(m[1], t, y); return n && n >= hom ? n : dung(m[1], t === 12 ? 1 : t + 1, t === 12 ? y + 1 : y); }
  if (/ (hom|@toi|@chieu|@sang|bua|ngay|dem|ca) nay /.test(s)) return hom; if (/ (hom qua|@toi qua) /.test(s)) return cong(hom, -1); if (/ ngay (kia|mot) /.test(s)) return cong(hom, 2); if (/ mai /.test(s)) return cong(hom, 1);
  const chu = { hai: "T2", ba: "T3", tu: "T4", nam: "T5", sau: "T6", bay: "T7" }; m = / (?:thu |t)([2-7])(?= |$)/.exec(s) || / thu (hai|ba|tu|nam|sau|bay) /.exec(s) || / (cn|chu nhat) /.exec(s); if (!m) return "";
  const th = /^\d$/.test(m[1]) ? "T" + m[1] : chu[m[1]] || "CN", i = THU.indexOf(th), h = THU.indexOf(thuCua(hom)); return / tuan (sau|toi) /.test(s) ? cong(hom, 7 - h + i) : cong(hom, (i - h + 7) % 7);
}

/* ---------- Hiểu ý ----------
   x: { hom, toi, gv: [{id, ten}], hv: [{id, ten}], buoi(ngay) → [{ca, coSo, mon, ds: [{gv, ten}]}], nghi: [ngày lớp nghỉ] }
   Trả về { loai: "lam" | "chon" | "mo" | "dap" } hoặc null khi không phải việc của quản gia */
export function hieu(cau, x) {
  const c = tachCau(cau, x.gv, x.hv, x.toi), s = c.s.replace(/ [.,;!?()] /g, " ").replace(/ +/g, " "), hom = x.hom, ngay = docNgay(s, hom), dap = (...chu) => ({ loai: "dap", chu });
  const nhom = /(?:viet|soan|dang|gui|nhan|lam|tao) (?:\S+ ){0,3}?(?:thong bao|tin)|^ thong bao| (?:nhan|bao|gui) (?:cho )?(?:ca lop|nhom lop|nhom|giao vien) /.test(s);
  if (nhom) { const i = cau.indexOf(":"), nd = i > 0 ? cau.slice(i + 1).trim() : ""; return { loai: "mo", viec: "tb", nd, gui: / giao vien /.test(s) ? "giaovien" : "tatca", tieuDe: "Viết thông báo", chu: nd ? `Chì điền sẵn: “${nd}”. Anh xem lại rồi bấm đăng.` : "Mở khung viết thông báo. Lần sau nhắn “thông báo: nội dung” thì Chì điền sẵn.", nut: "Mở khung viết" }; }
  // Tên trùng nhau thì hỏi lại, không đoán
  for (let i = 0; i < c.n; i++) { const a = c.ai(i); if (a.length > 1) return dap(`Có ${a.length} người tên ${goi(a[0].ten)}: ${ke(a.map(p => p.ten))}. Anh nhắn cả họ tên giúp Chì.`); }
  const mot = re => { const m = re.exec(s); return m ? m.slice(1).map(k => c.ai(k)?.[0]) : null; }, laGV = p => p && p.loai === "gv", hs = [...s.matchAll(/#(\d+)/g)].map(m => c.ai(m[1])[0]).find(p => p.loai === "hv"), hoi = / (ai|nao|may|bao nhieu|khi nao|bao gio|chua|khong) $| (ai|nao|khi nao|bao gio|may ca) /.test(s.replace(/ (the|nhu the) nao /g, " "));
  if (hs && / (nghi|di hoc lai|hoc lai|bao luu) /.test(s)) return { loai: "mo", viec: "hv", id: hs.id, tieuDe: hs.ten, chu: / hoc lai /.test(s) ? "Mở phiếu nghỉ của em để cho học lại." : "Mở phiếu tạm nghỉ, anh chọn ngày nghỉ và ngày học lại. Nghỉ một buổi thì ghi ở Điểm danh.", nut: "Mở phiếu nghỉ" };
  const tuan = / (hang tuan|moi tuan|moi thu|tu gio|co dinh|doi han|bo han|lau dai|cac (?:@\S+ )?(?:thu|t[2-7])) /.test(s), buoi = n => x.buoi(n).filter(b => (!c.ca || b.ca === c.ca) && (!c.coSo || b.coSo === c.coSo)).map(b => ({ ...b, ngay: n }));

  /* Hỏi */
  if (hoi && / (chua co|thieu|trong|chua xep|khong co) /.test(s) && / (nguoi|ai|gv|giao vien|ca|buoi|day) /.test(s)) {
    const ds = []; for (let i = 0; i < 14; i++) { const n = cong(hom, i); if (!x.nghi.includes(n)) ds.push(...buoi(n).filter(b => !b.ds.length)); } return ds.length ? { ...dap(`Trong 14 ngày tới còn ${ds.length} ca chưa có người dạy:`), ds: ds.slice(0, 10).map(b => hoa(tenBuoi(b, hom))), link: ["#van-hanh", "ca", "Mở Lịch dạy"] } : dap("Trong 14 ngày tới ca nào cũng có người dạy."); }
  if (hoi && !c.n && / (nghi) /.test(s) && / (lop|hom|ngay|mai|bao gio|khi nao|hoc) /.test(s)) { const ds = x.nghi.filter(n => n >= hom && (!ngay || n === ngay)).sort(); return dap(ngay ? `${hoa(tenNgay(ngay, hom))} ${ds.length ? "lớp nghỉ" : "lớp học bình thường"}.` : ds.length ? `Đang đặt lớp nghỉ: ${ke(ds.map(n => tenNgay(n, hom)))}.` : "Chưa đặt ngày lớp nghỉ nào."); }
  if (hoi && / (hoc vien|em|ban) /.test(s) && / vang /.test(s)) return { loai: "viec" };
  if (hoi && (c.n ? / (day|dung lop|co ca) / : / (ai (?:\S+ )?(?:day|dung lop)|ca nao|co (?:lop|ca|hoc)|day .*ai) /).test(s)) {
    const p = mot(/ (?:#(\w+)) /)?.[0]; if (laGV(p) && ngay && !/ ai /.test(s)) { const ds = x.nghi.includes(ngay) ? [] : buoi(ngay).filter(b => b.ds.some(y => y.gv === p.id)); return dap(ds.length ? `Có. ${goi(p.ten)} dạy ${ke(ds.map(b => tenBuoi(b, hom)))}.` : `Không. ${hoa(tenNgay(ngay, hom))} ${goi(p.ten)} không có ca.`); }
    if (laGV(p) && !/ ai /.test(s)) { const ds = []; for (let i = 0; i < 7; i++) { const n = cong(hom, i); if (!x.nghi.includes(n)) ds.push(...buoi(n).filter(b => b.ds.some(y => y.gv === p.id))); } return ds.length ? { ...dap(`7 ngày tới ${goi(p.ten)} dạy ${ds.length} ca:`), ds: ds.map(b => hoa(tenBuoi(b, hom))) } : dap(`7 ngày tới ${goi(p.ten)} không có ca nào.`); }
    const n = ngay || hom, ds = buoi(n); if (x.nghi.includes(n)) return dap(`${hoa(tenNgay(n, hom))} lớp nghỉ.`); return ds.length ? { ...dap(`${hoa(tenNgay(n, hom))}:`), ds: ds.map(b => `${hoa(TEN_CA[b.ca])}, ${b.coSo}: ${b.ds.length ? ke(b.ds.map(y => y.ten)) : "chưa có người"}`), link: ["#van-hanh", "ca", "Mở Lịch dạy"] } : dap(`${hoa(tenNgay(n, hom))} không có ca nào${c.coSo ? " ở " + c.coSo : ""}.`); }
  if (/ (viec (gi|nao|can)|can xu ly|co gi (moi|can)|(hom nay|nay) (lam gi|co gi)|tinh hinh) /.test(s)) return { loai: "viec" };

  /* Đổi lịch dạy */
  const thay = mot(/ #(\w+) (?:se )?(?:day |dung lop |vao )?(?:thay|ho|bu)(?: cho)?(?: ca)? #(\w+) /), doi = !thay && mot(/ (?:doi|thay|chuyen)(?: ca(?: cua)?| nguoi)? #(\w+) (?:sang|thanh|bang|cho|qua|lay)(?: cho)? #(\w+) /), bo_ = mot(/ (?:cho )?#(\w+) (?:\S+ ){0,2}?(?:xin nghi|nghi|ban|khong day|khong di|khong den|om|ve que) /);
  let nghi = thay ? thay[1] : doi ? doi[0] : bo_?.[0], day = thay ? thay[0] : doi ? doi[1] : null;
  if (!thay && !doi && nghi) { const kia = [...s.matchAll(/#(\w+)/g)].map(m => c.ai(m[1])[0]).find(p => p.id !== nghi.id); day = kia || null; }
  if (!nghi && [...s.matchAll(/#(\w+)/g)].length > 1) return dap("Mỗi lần Chì xếp một người. Anh nhắn riêng từng người, ví dụ “Linh dạy tối mai ở Bình Phú”.");
  const them = !nghi && / (them ca|them buoi|day them|day bu|mo (?:them )?ca|them) /.test(s), dayMot = !nghi && !them && mot(/ #(\w+) (?:se )?(?:day|dung lop|vao)(?: ca)?(?: thay| ho)? /)?.[0];
  if ([nghi, day].some(p => p && p.loai === "hv")) return dap("Chì thấy tên học viên trong câu đổi lịch dạy. Anh nhắn lại tên giáo viên giúp Chì.");
  if (nghi || dayMot || them || / (bot|bo|huy|xoa|nghi)(?: \S+)? ca | (ca|lop|buoi)(?: \S+){0,6}? nghi | nghi (hoc|lop|ca lop|day|ca|tet|le) | (lop|ca lop) (?:di )?hoc lai | mo lai lop | bo ngay nghi /.test(s) || (ngay && / nghi /.test(s))) {
    if (tuan) return { loai: "mo", viec: "lich", tieuDe: "Đổi lịch hằng tuần", chu: "Lịch hằng tuần thì bấm thẳng vào ca trong bảng Lịch dạy cho chắc, đổi người, đổi môn hoặc bớt ca đều ở đó.", nut: "Mở Lịch dạy" };
    if (ngay && ngay < hom) return dap(`${hoa(tenNgay(ngay, hom))} đã qua. Sửa công thì vào Vận hành, Chấm công.`);
    if (/ (hoc lai|mo lai lop|bo ngay nghi) /.test(s) && !nghi) { const n = ngay || x.nghi.filter(d => d >= hom).sort()[0]; return n && x.nghi.includes(n) ? viecNghi(n, false, hom) : dap(n ? `${hoa(tenNgay(n, hom))} lớp đang học bình thường.` : "Hiện không có ngày nghỉ nào đang đặt."); }
    if (them) { const p = [...s.matchAll(/#(\w+)/g)].map(m => c.ai(m[1])[0]).find(laGV), b = { ngay: ngay || "", ca: c.ca, coSo: c.coSo }; if (p && b.ngay && b.ca && b.coSo && x.buoiMo(b)) return viecBuoi(b, [], p, hom); return { loai: "mo", viec: "them", id: [b.ngay, b.ca, b.coSo].join("|"), tieuDe: "Thêm ca", chu: `${b.ngay && b.ca && b.coSo ? "Ca này đã tới giờ hoặc thiếu người dạy" : `Còn thiếu ${ke([!p && "người dạy", !b.ngay && "ngày", !b.ca && "ca sáng, chiều hay tối", !b.coSo && "cơ sở"].filter(Boolean))}`}. Mở bảng, Chì điền sẵn phần đã biết.`, nut: "Mở bảng Thêm ca" }; }
    if (nghi) {
      const tim = n => buoi(n).filter(b => b.ds.some(y => y.gv === nghi.id)); let ds = []; if (ngay) ds = tim(ngay); else for (let i = 0; i < 14 && ds.length < 5; i++) ds.push(...tim(cong(hom, i)));
      if (!ds.length) return dap(ngay ? `${hoa(tenNgay(ngay, hom))} ${goi(nghi.ten)} không có ca${c.ca ? " " + TEN_CA[c.ca] : ""}${c.coSo ? " ở " + c.coSo : ""} nào.` : `14 ngày tới ${goi(nghi.ten)} không có ca nào.`);
      const v = ds.map(b => viecBuoi(b, [{ id: nghi.id, ten: nghi.ten }], day, hom)); return ngay && v.length === 1 ? v[0] : { loai: "chon", chu: `${goi(nghi.ten)} nghỉ ca nào?`, chon: v }; }
    if (dayMot) { if (!laGV(dayMot)) return null; const ds = buoi(ngay || hom).filter(b => !b.ds.some(y => y.gv === dayMot.id)); if (!ngay) return dap(`${goi(dayMot.ten)} dạy ngày nào? Anh nhắn thêm ngày, ví dụ “${goi(dayMot.ten)} dạy tối mai ở Bình Phú”.`); if (!ds.length) return dap(`${hoa(tenNgay(ngay, hom))} không có ca nào để xếp ${goi(dayMot.ten)}. Muốn mở ca mới thì nhắn “thêm ca”.`); const v = ds.flatMap(b => b.ds.length ? b.ds.map(y => viecBuoi(b, [{ id: y.gv, ten: y.ten }], dayMot, hom)) : [viecBuoi(b, [], dayMot, hom)]); return v.length === 1 ? v[0] : { loai: "chon", chu: `${goi(dayMot.ten)} dạy ca nào, thay ai?`, chon: v }; }
    if (!ngay) return dap("Nghỉ ngày nào? Anh nhắn thêm ngày, ví dụ “lớp nghỉ thứ Bảy” hoặc “bỏ ca tối mai ở Kim Quan”.");
    if (x.nghi.includes(ngay)) return dap(`${hoa(tenNgay(ngay, hom))} đã đặt lớp nghỉ rồi.`);
    const ds = buoi(ngay).filter(b => b.ds.length), caLop = viecNghi(ngay, true, hom); if (!c.ca && !c.coSo) return caLop;
    if (!ds.length) return dap(`${hoa(tenNgay(ngay, hom))} không có ca${c.ca ? " " + TEN_CA[c.ca] : ""} nào có người dạy${c.coSo ? " ở " + c.coSo : ""}.`);
    const v = ds.map(b => viecBuoi(b, b.ds.map(y => ({ id: y.gv, ten: y.ten })), null, hom, true)); return v.length === 1 && c.coSo ? v[0] : { loai: "chon", chu: "Cho nghỉ phần nào?", chon: [...v, ...(c.coSo ? [] : [caLop])] };
  }
  if (/ (hoa cu|hoa don|don hang) /.test(s) && / (ai|bao nhieu|may|cho|chua|dat|don|xac nhan|bao gia) /.test(s)) return { loai: "hoacu" };
  return null;
}
// Một buổi riêng: ai nghỉ, ai dạy. tin: câu báo cho nhóm giáo viên
function viecBuoi(b, nghi, day, hom, caNghi = false) {
  const buoi = { ngay: b.ngay, ca: b.ca, coSo: b.coSo }, ten = hoa(tenBuoi(buoi, hom)), ng = ke(nghi.map(p => goi(p.ten))), d = day && goi(day.ten), nd = caNghi ? `Ca này nghỉ, ${ng} không dạy` : nghi.length ? d ? `${d} dạy thay ${ng}` : `${ng} nghỉ, chưa có người thay` : `${d} dạy thêm`;
  return { loai: "lam", viec: "buoi", buoi, nghi, day: day ? { id: day.id, ten: day.ten } : null, tieuDe: ten, nd, ghi: caNghi ? "Học viên không thấy ca nghỉ này trên web. Lưu xong chép tin gửi nhóm lớp nhé." : "Chỉ đổi buổi này, lịch hằng tuần giữ nguyên.", tin: caNghi ? `Ca ${TEN_CA[b.ca]} ${TEN_THU[thuCua(b.ngay)]} ${ngan(b.ngay)} ở ${b.coSo} nghỉ nhé các em.` : `Ca ${TEN_CA[b.ca]} ${TEN_THU[thuCua(b.ngay)]} ${ngan(b.ngay)} ở ${b.coSo}: ${nghi.length && !d ? `${ng} nghỉ, bạn nào dạy thay được thì nhắn anh.` : nd + "."}` };
}
const viecNghi = (ngay, nghi, hom) => ({ loai: "lam", viec: "nghi", ngay, nghi, tieuDe: hoa(tenNgay(ngay, hom)), nd: nghi ? "Cả lớp nghỉ, cả hai cơ sở" : "Lớp học lại bình thường", ghi: nghi ? "Học viên thấy trên lịch học, web không nhắc đi học và điểm danh ngày này." : "Bỏ dấu lớp nghỉ, web nhắc lại như thường.", tin: nghi ? `${hoa(TEN_THU[thuCua(ngay)])} ${ngan(ngay)} lớp nghỉ cả hai cơ sở. Các em xem lịch buổi sau trên web nhé.` : `${hoa(TEN_THU[thuCua(ngay)])} ${ngan(ngay)} lớp học bình thường nhé các em.` });

/* ---------- Câu trả lời trong khung chat ----------
   o: x của hieu() cộng { ghi(b, nghi, day) → hàm trả lại, doiNghi(ngay), viec() → [chữ], hoaCu() → [{tieuDe, nd}], mo(viec, k), toast, di(link, the) } */
export function tra(cau, o) {
  const k = hieu(cau, o); if (!k) return null; const el = document.createElement("div"); el.className = "qg"; ve(el, k, o); return el;
}
const dong = ds => ds?.length ? `<ul>${ds.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : "";
function ve(el, k, o) {
  const nut = (chu, viec, chinh) => `<button type="button" class="tl-lich-nut${chinh ? " chinh" : ""}" data-qg="${viec}">${esc(chu)}</button>`, gan = f => { for (const b of el.querySelectorAll("[data-qg]")) b.onclick = () => f(b.dataset.qg, b); };
  if (k.loai === "viec") k = { loai: "dap", chu: [o.viec().length ? "Việc đang chờ anh:" : "Không có việc nào đang chờ."], ds: o.viec(), link: ["#van-hanh", "", "Mở Vận hành"] };
  if (k.loai === "hoacu") { const v = o.hoaCu(); k = { loai: "dap", chu: [v.length ? "Hoạ cụ:" : "Không có đơn hoạ cụ nào đang chờ."], ds: v.map(x => `${x.tieuDe}. ${x.nd}`), link: ["#hoa-cu", "", "Mở Hoạ cụ"] }; }
  if (k.loai === "dap") { el.innerHTML = `<p>${esc(k.chu.join(" "))}</p>${dong(k.ds)}${k.link ? `<div class="qg-nut">${nut(k.link[2], "di")}</div>` : ""}`; return gan(() => o.di(k.link[0], k.link[1])); }
  if (k.loai === "mo") { el.innerHTML = `<b>${esc(k.tieuDe)}</b><p>${esc(k.chu)}</p><div class="qg-nut">${nut(k.nut, "mo", 1)}</div>`; return gan(() => o.mo(k.viec, k)); }
  if (k.loai === "chon") { el.innerHTML = `<p>${esc(k.chu)}</p><div class="qg-chon">${k.chon.map((v, i) => `<button type="button" data-qg="${i}"><b>${esc(v.tieuDe)}</b><small>${esc(v.nd)}</small></button>`).join("")}</div>`; return gan(i => ve(el, k.chon[+i], o)); }
  el.innerHTML = `<b>${esc(k.tieuDe)}</b><p class="qg-nd">${esc(k.nd)}</p><p class="qg-ghi">${esc(k.ghi)}</p><div class="qg-nut">${nut("Làm luôn", "lam", 1)}${nut("Thôi", "thoi")}</div>`;
  gan(async (viec, b) => {
    if (viec === "thoi") { el.innerHTML = `<p>Đã bỏ, chưa đổi gì.</p>`; return; }
    for (const y of el.querySelectorAll("button")) y.disabled = true; b.textContent = "Đang lưu…"; let lai;
    try { lai = k.viec === "buoi" ? await o.ghi(k.buoi, k.nghi, k.day) : (await o.doiNghi(k.ngay), () => o.doiNghi(k.ngay)); } catch (e) { ve(el, k, o); el.insertAdjacentHTML("beforeend", `<p class="qg-loi" role="alert">${esc(e?.noi || "Chưa lưu được. Kiểm tra mạng rồi bấm lại.")}</p>`); return; }
    el.innerHTML = `<b>✓ ${esc(k.tieuDe)}</b><p class="qg-nd">${esc(k.nd)}</p><div class="qg-nut">${nut("Chép tin báo nhóm", "tin")}${nut("Hoàn tác", "lai")}</div>`;
    gan(async (v, c) => { if (v === "tin") { try { await navigator.clipboard.writeText(k.tin); o.toast("Đã chép ✓ Dán vào nhóm."); } catch (e) { el.insertAdjacentHTML("beforeend", `<p class="qg-ghi">${esc(k.tin)}</p>`); c.remove(); } return; }
      c.disabled = true; try { await lai(); el.innerHTML = `<p>Đã trả lại như cũ.</p>`; } catch (e) { c.disabled = false; o.toast("Chưa trả lại được. Bấm lại giúp.", "err"); } });
  });
}
