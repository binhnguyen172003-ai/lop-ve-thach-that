// Giao bài theo khoá (năm sinh): 2009 = 2K9, 2010 = 2K10, 2011 = 2K11…
export const KHOA_CHINH = [2009, 2010, 2011];
export const tenKhoa = n => Number(n) >= 2000 ? "2K" + (Number(n) - 2000) : String(n);
export const khoaCua = r => Number(r?.namSinh || String(r?.ngaySinh || "").slice(0, 4)) || 0;
const chonKhoa = h => Array.isArray(h.khoaHV) && h.khoaHV.length ? h.khoaHV.map(Number) : null;
// Bài giao cho cả lớp (choHv, khoaHV, coSo trống) hoặc giới hạn theo từng học viên / khoá / cơ sở
export const giaoCho = (h, r) => (!Array.isArray(h.choHv) || !h.choHv.length || h.choHv.includes(r.id))
  && (!chonKhoa(h) || chonKhoa(h).includes(khoaCua(r)))
  && (!h.coSo || String(r.coso || "").includes(h.coSo));
export const nhanKhoa = h => (chonKhoa(h) || []).sort((a, b) => a - b).map(tenKhoa).join(", ");
// Ngày thi dùng chung mọi trường; năm thi theo khoá: 2K9 thi năm 2027, 2K10 năm 2028, 2K11 năm 2029.
// md = "tháng-ngày" của mốc chung, namMacDinh = năm thi khi chưa biết năm sinh.
export const namThiCua = (r, namMacDinh) => khoaCua(r) ? khoaCua(r) + 18 : namMacDinh;
export const ngayThiKhoa = (r, md, namMacDinh) => namThiCua(r, namMacDinh) + "-" + md;
