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
  const { hom, diemDanh = {}, hoiDi = {}, lichEm = [] } = o, n = lech(cuoi, hom);
  const phep = [...Object.keys(diemDanh || {}).filter(k => diemDanh[k] === "phep"), ...Object.keys(hoiDi || {}).filter(k => hoiDi[k] === "nghi")].some(k => k.slice(0, 10) > cuoi && k.slice(0, 10) <= hom);
  let lo = 0;                                              // số buổi em đã chọn mà trôi qua, không tính hôm nay
  for (let i = 1; i < n; i++) { const t = THU[new Date(Date.parse(cuoi) + i * 864e5).getUTCDay()]; lo += (lichEm || []).filter(x => x.split("-")[0] === t).length; }
  return { cuoi, n, lo, phep, moc: n >= MOC.bao ? 14 : n >= MOC.ro ? 7 : n >= MOC.nhe ? 3 : 0 };
}

const BAI_LOI = {
  hinh: { ten: "sai hình", them: "Thêm 15 phút: dựng lại khung hình bài gần nhất, chỉ dùng nét. Đo chiều cao so với chiều ngang, kẻ trục, rồi mới so từng phần." },
  bocuc: { ten: "lệch bố cục", them: "Thêm 15 phút: trước khi vẽ, phác 3 khung nhỏ cho cùng một mẫu. Cân khoảng trống bốn phía rồi chọn một khung để vẽ." },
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
// Chỉ một gợi ý mỗi lúc, theo thứ tự: bắt nhịp lại → làm lại bài chưa đạt → sửa lỗi lặp → khó hơn
export function goiYBai({ nghi, no = 0, cham = [], soLoi, ve, bayGio }) {
  const ds = [...cham].sort((a, b) => b.luc - a.luc), lap = loiLap({ cham, soLoi, bayGio }), yeu = monYeu(ve), kem = yeu ? `Còn sức thì ưu tiên ${yeu}, đang là bài thấp điểm hơn của em.` : "";
  if ((nghi && nghi.moc >= 7) || no >= NO_NHIEU) return { loai: "giam", ten: "Bắt nhịp lại, chỉ 1 bài ngắn",
    nd: no ? "Chọn 1 bài còn nợ dễ nhất, vẽ 20 phút rồi nộp. Chưa cần làm hết ngay, xong bài này mới tính bài sau." : "Vẽ lại 20 phút một bài em đã từng làm được, chụp ảnh nộp. Chưa cần đuổi bài mới.", vi: no >= NO_NHIEU ? `Em đang nợ ${no} bài.` : `${nghi.n} ngày rồi web chưa thấy em vẽ.` };
  if (ds[0] && ds[0].trangThai === "lamlai" && !ds[0].daNopLai) return { loai: "giu", ten: `Làm lại: ${ds[0].ten}`, nd: "Sửa đúng chỗ anh chị đã ghi rồi nộp lại. Đạt bài này mới sang bài mới." + (lap ? " " + BAI_LOI[lap.ma].them : ""), vi: "Bài gần nhất chưa đạt." };
  if (lap) return { loai: "sua", loi: lap.ma, ten: `Sửa lỗi ${BAI_LOI[lap.ma].ten}`, nd: BAI_LOI[lap.ma].them, vi: `Lỗi này có ở ${lap.so} trong 3 bài gần nhất.` };
  if (ds.length >= 3 && ds.slice(0, 3).every(x => x.trangThai === "dat")) return { loai: "kho", ten: "Thử bài khó hơn", nd: "Vẽ lại mẫu gần nhất ở góc khác và tự bấm giờ. Muốn lên bài mới thì đưa anh chị xem." + (kem ? " " + kem : ""), vi: "3 bài gần nhất đều đạt." };
  return yeu ? { loai: "mon", ten: `Ưu tiên ${yeu}`, nd: "Làm bài của buổi trước, còn thời gian thì vẽ thêm môn này.", vi: "Đây là bài thấp điểm hơn trong mục tiêu em đã nhập." } : null;
}
export const TEN_GOI_Y = { giam: "Giảm bài", giu: "Giữ bài", sua: "Thêm bài sửa lỗi", kho: "Tăng độ khó", mon: "Ưu tiên môn" };

// Nhắc học viên: mỗi mốc một lần cho mỗi đợt nghỉ (id gắn ngày hoạt động cuối nên không lặp lại mỗi ngày). Không gọi em là lười.
export function nhacNghi(ten, g) {
  if (!g || !g.moc || (g.phep && g.moc === 3)) return null;
  const a = { id: `nghi-${g.moc}-${g.cuoi}`, icon: "🌱", muc: g.moc === 3 ? "" : "gap" }, t = goi(ten);
  if (g.moc === 3) return { ...a, tieuDe: `${t} ơi, ${g.n} ngày rồi web chưa thấy em vẽ`, nd: "Tối nay kéo nét hoặc phác một khối 15 phút thôi, xong chụp gửi anh. Em có vẽ mà chưa đánh dấu thì bấm “Em vẽ rồi”." };
  const cham = g.lo && !g.phep ? ` Trong đó có ${g.lo} buổi em đã chọn đi học.` : "";
  if (g.moc === 7) return { ...a, tieuDe: `${g.n} ngày rồi web chưa thấy em vẽ`, nd: `${cham.trim()}${cham ? " " : ""}Em đang bận hay vướng chỗ nào thì nhắn anh. Quay lại bằng một bài ngắn là được, chưa cần làm bù hết.` };
  return { ...a, tieuDe: `${t} quay lại rồi à`, nd: "Nghỉ một thời gian thì tay cứng là bình thường. Bắt đầu lại bằng một bài 20 phút, hôm tới lớp hỏi anh để xếp lại bài cho vừa sức." };
}
// Tin anh gửi riêng khi em nghỉ từ 14 ngày: giáo viên sửa được trước khi gửi
export function tinNghi(ten, g) {
  return `${goi(ten)} ơi, dạo này anh chưa thấy em đi học hay nộp bài${g && g.phep ? ", anh biết em có xin nghỉ rồi" : ""}. Em bận thi, mệt hay đang vướng chỗ nào thì nói anh nghe nhé.\n` +
    "Em không cần làm bù hết bài cũ. Tuần này em chọn một buổi tới lớp, anh xếp lại bài cho vừa sức.";
}

// Mẹo ngắn mỗi ngày, lấy từ giáo án của lớp. Hôm có buổi Màu thì hiện mẹo màu.
const MEO = {
  hinh: ["Nheo một mắt lại, chi tiết chìm đi thì mới thấy mảng sáng tối lớn.", "Để bài ra xa 2 mét rồi hãy tìm lỗi. Ngồi sát chỉ thấy chi tiết.", "Hình sai thì đánh bóng đẹp mấy cũng không cứu được. Đo lại trước khi lên bóng.",
    "Dựng hình bằng nét thẳng, dài và nhẹ, kể cả khi vẽ khối tròn.", "Phản quang nằm trong mặt tối, không bao giờ sáng bằng mặt sáng.", "Gần rõ, xa mờ. Cạnh nào cũng rõ như nhau thì bài sẽ phẳng.", "Kê một tờ giấy dưới tay, bài sạch hơn hẳn."],
  mau: ["Màu ướt đậm hơn màu khô. Tô thử ra ngoài, đợi khô rồi hãy so.", "Không có màu xấu, chỉ có màu đặt sai chỗ. Chọn màu chủ đạo trước, màu nhấn sau.", "Màu chưa ổn thì nhìn lại sắc độ trước: mảng nào sáng, mảng nào tối.",
    "Muốn tối màu, thử pha hai màu đối nhau trước khi lấy đen.", "Quá nhiều màu trong một bài thì mắt không biết nhìn vào đâu.", "Màu cũ khô hẳn rồi mới tô đè, không thì bẩn cả mảng."],
};
export function meoNgay(hom, mon = "") {
  const ds = /màu/i.test(mon) ? MEO.mau : /hình|tượng/i.test(mon) ? MEO.hinh : [...MEO.hinh, ...MEO.mau];
  return ds[Math.floor(Date.parse(hom) / 864e5) % ds.length];
}
