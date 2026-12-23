// Học viên tạm nghỉ: hocvien.tamNghi = [{ tu, den, lyDo }]. tu = ngày bắt đầu nghỉ, den = ngày đi học lại ("" là chưa hẹn).
// Đến ngày "den" thì web tự coi là đi học lại, không ai phải bấm. Đợt cũ được giữ để không tính nợ bài, vắng trong thời gian đó.
const NGAY = /^\d{4}-\d{2}-\d{2}$/;
export const dotNghi = r => (Array.isArray(r?.tamNghi) ? r.tamNghi : []).filter(n => n && NGAY.test(n.tu || "") && (!n.den || n.den > n.tu));
const phu = (n, ngay) => !!ngay && n.tu <= ngay && (!n.den || ngay < n.den);
export const dangNghi = (r, ngay) => dotNghi(r).find(n => phu(n, ngay)) || null;
export const sapNghi = (r, ngay) => dotNghi(r).find(n => n.tu > ngay) || null;
export const congNgay = (ngay, n) => new Date(Date.parse(ngay) + n * 864e5).toISOString().slice(0, 10);
// Các ngày em tạm nghỉ, từ ngày "tu" tới hết ngày "hom"
export function ngayTrongNghi(r, tu, hom) {
  const ds = []; if (!dotNghi(r).length) return ds;
  for (let d = tu; d <= hom && ds.length < 800; d = congNgay(d, 1)) if (dangNghi(r, d)) ds.push(d);
  return ds;
}
// Danh sách mới sau khi quản lý đặt / sửa đợt nghỉ hiện tại (hoặc sắp tới); các đợt đã qua giữ nguyên
export function datNghi(r, hom, moi) {
  const cu = dotNghi(r).filter(n => n.den && n.den <= hom);
  return [...cu.filter(n => n.den <= moi.tu), { tu: moi.tu, den: moi.den || "", lyDo: String(moi.lyDo || "").trim().slice(0, 120) }].slice(-20);
}
// Đi học lại từ hôm nay: đóng đợt đang nghỉ; đợt chưa bắt đầu hoặc mới bắt đầu hôm nay thì bỏ hẳn
export const hocLai = (r, hom) => dotNghi(r).filter(n => n.tu < hom).map(n => phu(n, hom) ? { ...n, den: hom } : n);
const ngan = d => { const [, m, x] = d.split("-"); return `${Number(x)}/${Number(m)}`; };
export const nhanNghi = n => `Tạm nghỉ từ ${ngan(n.tu)}, ${n.den ? `học lại ${ngan(n.den)}` : "chưa hẹn ngày học lại"}`;
