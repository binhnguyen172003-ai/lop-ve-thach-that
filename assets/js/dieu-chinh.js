// TỰ ĐIỀU CHỈNH: từ bài đã chấm, sổ lỗi, ngày hoạt động → một gợi ý bài cho em, và mốc nhắc 3 / 7 / 14 ngày.
// Chỉ tính toán, không đụng tới trang nên kiểm thử riêng được. Web chỉ gợi ý; cho lên bài là anh chị quyết.
export const MOC = { nhe: 3, ro: 7, bao: 14 };            // số ngày web chưa thấy em vẽ hoặc đi học
export const NO_NHIEU = 3;                                // từ 3 bài quá hạn thì giảm bài cho em bắt nhịp lại
const GAN = 21 * 864e5;                                   // lỗi tự ghi trong 21 ngày mới tính là "gần đây"
const NGAY = /^\d{4}-\d{2}-\d{2}$/, THU = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const lech = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const goi = ten => String(ten || "").trim().split(/\s+/).pop() || "em";

// Ngày hoạt động gần nhất: đi học (điểm danh hoặc em tự báo), nộp bài, tự báo đã vẽ
export function ngayCuoi({ hom, diemDanh = {}, hoiDi = {}, ngayNop = [], veNgay = {} }) {
  return [...Object.keys(diemDanh || {}).filter(k => ["co", "muon", "bu"].includes(diemDanh[k])).map(k => k.slice(0, 10)),
    ...Object.keys(hoiDi || {}).filter(k => hoiDi[k] === "co").map(k => k.slice(0, 10)),
    ...(ngayNop || []), ...Object.keys(veNgay || {}).filter(k => veNgay[k])].filter(d => NGAY.test(d) && d <= hom).sort().at(-1) || null;
}
// null khi web chưa có dữ liệu nào của em: không đoán là em nghỉ
export function tinhNghi(o) {
  const cuoi = ngayCuoi(o); if (!cuoi) return null;
  const { hom, diemDanh = {}, hoiDi = {}, lichEm = [], ngayNghi = [] } = o, n = lech(cuoi, hom), lopNghi = (ngayNghi || []).filter(d => d > cuoi && d <= hom).length, tinh = n - lopNghi;   // ngày lớp nghỉ không tính vào mốc
  const phep = [...Object.keys(diemDanh || {}).filter(k => diemDanh[k] === "phep"), ...Object.keys(hoiDi || {}).filter(k => hoiDi[k] === "nghi")].some(k => k.slice(0, 10) > cuoi && k.slice(0, 10) <= hom);
  let lo = 0;                                              // số buổi em đã chọn mà trôi qua, không tính hôm nay
  for (let i = 1; i < n; i++) { const d = new Date(Date.parse(cuoi) + i * 864e5).toISOString().slice(0, 10); if ((ngayNghi || []).includes(d)) continue; const t = THU[new Date(Date.parse(cuoi) + i * 864e5).getUTCDay()]; lo += (lichEm || []).filter(x => x.split("-")[0] === t).length; }
  return { cuoi, n, lo, phep, moc: tinh >= MOC.bao ? 14 : tinh >= MOC.ro ? 7 : tinh >= MOC.nhe ? 3 : 0 };
}

const BAI_LOI = {
  hinh: { ten: "dựng hình", loi: "sai hình", them: "Dựng lại hình bài gần nhất trong 15 phút, chỉ vẽ nét, chưa lên bóng. Đo chiều cao, chiều ngang trước." },
  bocuc: { ten: "bố cục", loi: "lệch bố cục", them: "Trước khi vẽ, phác 3 bố cục nhỏ trong 15 phút. Chọn cái cân nhất rồi mới vẽ." },
};
// cham: bài đã chấm [{ ten, luc, trangThai, tieuChi, daNopLai }]; soLoi: { buổi: { lỗi: thời điểm } }
export function loiLap({ cham = [], soLoi = {}, bayGio = Date.now() }) {
  const gan = [...cham].sort((a, b) => b.luc - a.luc).slice(0, 3);
  const so = Object.values(soLoi || {}).map(b => ({ b: b || {}, t: Math.max(0, ...Object.values(b || {}).filter(v => typeof v === "number")) }))
    .filter(x => Object.values(x.b).some(Boolean) && (!x.t || bayGio - x.t < GAN)).sort((a, b) => b.t - a.t).slice(0, 3);
  return ["hinh", "bocuc"].map(ma => ({ ma, so: Math.max(gan.filter(x => x.tieuChi && x.tieuChi[ma] === false).length, so.filter(x => x.b[ma]).length) }))
    .filter(x => x.so >= 2).sort((a, b) => b.so - a.so)[0] || null;
}
// Bài vẽ đang thấp hơn trong mục tiêu em nhập ở "Em cần bao nhiêu điểm": [[tên, điểm, tối đa]]
export function monYeu(ve = []) {
  const x = ve.map(([ten, d, max]) => { const s = String(d ?? "").trim().replace(",", "."); return { ten, p: s === "" ? NaN : Number(s) / max }; });
  if (x.length < 2 || x.some(v => !Number.isFinite(v.p))) return "";
  x.sort((a, b) => a.p - b.p); return x[0].p < x[1].p ? x[0].ten : "";
}
// Chỉ một gợi ý mỗi lúc, theo thứ tự: bắt nhịp lại → làm lại bài chưa đạt → sửa lỗi lặp → khó hơn. Câu ngắn, nói thẳng việc cần làm.
export function goiYBai({ nghi, no = 0, cham = [], soLoi, ve, bayGio }) {
  const ds = [...cham].sort((a, b) => b.luc - a.luc), lap = loiLap({ cham, soLoi, bayGio }), yeu = monYeu(ve);
  if ((nghi && nghi.moc >= 7) || no >= NO_NHIEU) return { loai: "giam", ten: "Làm 1 bài ngắn trước",
    nd: no ? "Chọn 1 bài còn thiếu, vẽ 20 phút rồi nộp. Xong mới làm bài khác." : "Vẽ lại 1 bài cũ trong 20 phút rồi nộp.", vi: no >= NO_NHIEU ? `Đang thiếu ${no} bài.` : `Đã ${nghi.n} ngày chưa có bài.` };
  if (ds[0] && ds[0].trangThai === "lamlai" && !ds[0].daNopLai) return { loai: "giu", ten: `Làm lại: ${ds[0].ten}`, nd: "Sửa chỗ anh chị đã ghi rồi nộp lại. Đạt bài này mới học bài mới.", vi: "Bài gần nhất chưa đạt." };
  if (lap) return { loai: "sua", loi: lap.ma, ten: `Tập thêm ${BAI_LOI[lap.ma].ten}`, nd: BAI_LOI[lap.ma].them, vi: `${lap.so} trong 3 bài gần nhất bị ${BAI_LOI[lap.ma].loi}.` };
  if (ds.length >= 3 && ds.slice(0, 3).every(x => x.trangThai === "dat")) return { loai: "kho", ten: "Làm bài khó hơn", nd: "Vẽ lại mẫu gần nhất ở góc khác, có bấm giờ. Muốn học bài mới thì hỏi anh chị.", vi: "3 bài gần nhất đều đạt." };
  return yeu ? { loai: "mon", ten: `Tập thêm ${yeu}`, nd: "Làm xong bài về nhà thì vẽ thêm môn này.", vi: "Môn này em đang thấp điểm hơn." } : null;
}
export const TEN_GOI_Y = { giam: "Giảm bài", giu: "Làm lại", sua: "Tập thêm lỗi sai", kho: "Bài khó hơn", mon: "Tập thêm môn" };

// Nhắc học viên: mỗi mốc một lần cho mỗi đợt nghỉ (id gắn ngày hoạt động cuối nên không lặp lại mỗi ngày). Không gọi em là lười.
export function nhacNghi(ten, g) {
  if (!g || !g.moc || (g.phep && g.moc === 3)) return null;
  const a = { id: `nghi-${g.moc}-${g.cuoi}`, icon: "✏️", muc: g.moc === 3 ? "" : "gap", tieuDe: `${goi(ten)} ơi, ${g.n} ngày rồi chưa thấy bài của em` };
  if (g.moc === 3) return { ...a, nd: "Tối nay vẽ 15 phút rồi nộp nhé. Vẽ rồi mà quên đánh dấu thì bấm “Em vẽ rồi”." };
  if (g.moc === 7) return { ...a, nd: `${g.lo && !g.phep ? `Lịch có ${g.lo} buổi mà chưa thấy em đến. ` : ""}Bận gì thì nhắn anh. Hôm nay vẽ lại 1 bài ngắn trước.` };
  return { ...a, nd: "Hôm nay vẽ 1 bài 20 phút trước. Đến lớp thì hỏi anh để xếp lại bài." };
}
// Tin anh gửi riêng khi em nghỉ từ 14 ngày: giáo viên sửa được trước khi gửi
export function tinNghi(ten, g) {
  return g && g.phep ? `${goi(ten)} ơi, em xin nghỉ cũng được ${g.n} ngày rồi. Khi nào học lại thì báo anh để anh xếp bài nhé.`
    : `${goi(ten)} ơi, ${g ? g.n + " ngày rồi" : "dạo này"} anh chưa thấy em đi học với nộp bài. Có việc gì thì nhắn anh nhé.\nTuần này em đến được hôm nào thì báo anh, anh xếp bài cho.`;
}

// Mẹo ngắn mỗi ngày, lấy từ giáo án của lớp. Hôm có buổi Màu thì hiện mẹo màu.
const MEO = {
  hinh: ["Nheo mắt để nhìn rõ mảng sáng, mảng tối.", "Để bài ra xa 2 mét rồi so với mẫu.", "Đo lại hình trước khi lên bóng.", "Dựng hình bằng nét thẳng, dài, nhẹ tay.",
    "Phản quang luôn tối hơn mặt sáng.", "Chỗ gần vẽ rõ, chỗ xa vẽ mờ.", "Kê giấy dưới tay để bài không bị bẩn."],
  mau: ["Màu khô sẽ nhạt hơn lúc ướt. Tô thử ra giấy nháp trước.", "Chọn màu chính trước, màu nhấn sau.", "Màu chưa đẹp thì xem lại sáng tối trước.",
    "Muốn màu tối đi thì pha với màu đối diện, đừng lấy đen ngay.", "Một bài đừng dùng quá nhiều màu.", "Đợi màu khô hẳn rồi mới tô đè."],
};
export function meoNgay(hom, mon = "") {
  const ds = /màu/i.test(mon) ? MEO.mau : /hình|tượng/i.test(mon) ? MEO.hinh : [...MEO.hinh, ...MEO.mau];
  return ds[Math.floor(Date.parse(hom) / 864e5) % ds.length];
}
