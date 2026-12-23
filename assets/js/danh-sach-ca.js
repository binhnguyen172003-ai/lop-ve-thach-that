export const GO_KHOI_CA = "__go__";

// Quyền tham gia ca là dữ liệu riêng; điểm danh và hồ sơ luôn được giữ nguyên.
export function thuocDanhSachCa(hocVien, diemDanh = {}, coSo = "", khoaCa = "") {
  const chon = diemDanh["ds:" + khoaCa];
  if (chon === GO_KHOI_CA) return false;
  if (chon) return !coSo || chon === coSo;
  if (!coSo) return true;
  const daDiemDanhTai = diemDanh["cs:" + khoaCa];
  return daDiemDanhTai ? daDiemDanhTai === coSo : String(hocVien.coso || "").includes(coSo);
}

// Em có hay học ca này không (khoaCa = "2026-12-23_toi").
// "da": 28 ngày trước ngày đó đã được điểm danh cùng thứ, cùng ca (học bù là đi một lần nên không tính).
// "lich": em tự chọn lịch ca này, em đã báo đi hoặc nghỉ, anh chị đã thêm em vào ca hoặc đã điểm danh.
export function hayHocCa(diemDanh = {}, tienDo = {}, khoaCa = "") {
  const ngay = khoaCa.slice(0, 10), ca = khoaCa.slice(11), moc = Date.parse(ngay);
  for (const tuan of [1, 2, 3, 4]) {
    const v = diemDanh[new Date(moc - tuan * 7 * 864e5).toISOString().slice(0, 10) + "_" + ca];
    if (v && v !== "bu") return "da";
  }
  const thu = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][new Date(moc).getUTCDay()], them = diemDanh["ds:" + khoaCa];
  return diemDanh[khoaCa] || (them && them !== GO_KHOI_CA) || (tienDo.hoiDi || {})[khoaCa] || (tienDo.lichEm || []).includes(`${thu}-${ca}`) ? "lich" : "";
}
