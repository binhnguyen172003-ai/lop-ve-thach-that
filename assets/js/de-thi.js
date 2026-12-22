// Ảnh đề theo mẫu đề thi thử của lớp (khổ A5 ngang, chữ có chân), nền đen chữ sáng cho hợp giao diện web. Vẽ ngay trên máy, không gửi đi đâu.
// Khung hình, chất liệu, thời gian là mức lớp dùng ở kỳ thi thử 20/12/2026; anh chị sửa được trên form trước khi giao.
const YC_MAU = "Bố cục có chính – phụ, có điểm nhấn; hình và nền liên kết.\nMàu sắc hài hoà, có trọng tâm và sắc độ rõ ràng.\nMảng màu gọn, sạch.";
export const MAU_DE = [
  { ma: "kt", ten: "Màu · Kiến trúc Hà Nội", mon: "BÀI TẬP MÀU", truong: "ĐỀ KIẾN TRÚC", khung: "Hình vuông 25 × 25 cm", cl: "Màu bột", phut: 150, yc: YC_MAU },
  { ma: "mtcn", ten: "Màu · Mỹ thuật Công nghiệp", mon: "BÀI TẬP MÀU", truong: "ĐỀ MỸ THUẬT CÔNG NGHIỆP", khung: "Hình chữ nhật 25 × 30 cm", cl: "Màu bột", phut: 240, yc: YC_MAU },
  { ma: "sis", ten: "Màu · SIS (ĐHQGHN)", mon: "BÀI TẬP MÀU", truong: "ĐỀ SIS – ĐHQGHN", khung: "Giấy A3", cl: "Chọn một: màu bột, màu nước hoặc gouache", phut: 150, yc: YC_MAU },
  { ma: "sp", ten: "Màu · Sư phạm Nghệ thuật TW", mon: "BÀI TẬP MÀU", truong: "ĐỀ SƯ PHẠM", khung: "Hình tròn đường kính 24 cm", cl: "Màu bột", phut: 240, yc: YC_MAU },
  { ma: "mt2", ten: "Mỹ thuật 2 · Khối V", mon: "BÀI TẬP MỸ THUẬT 2", truong: "KHỐI V", khung: "25 × 30 cm", cl: "Chì đen", phut: 150, yc: "Đúng 5 sắc độ, phân biệt rõ.\nDùng nét thẳng, nét cong và hình khối cơ bản.\nBố cục có trọng tâm và chiều sâu.\nNét gọn, mảng sạch." },
  { ma: "sisv", ten: "Bố cục tạo hình · SIS Khối V", mon: "BÀI TẬP BỐ CỤC TẠO HÌNH", truong: "ĐỀ SIS – ĐHQGHN · KHỐI V", khung: "Giấy A3", cl: "Chì đen", phut: 150, yc: "Bố cục có trọng tâm và chiều sâu.\nSắc độ phân biệt rõ.\nNét gọn, mảng sạch." },
  { ma: "hh", ten: "Hình hoạ (người, tượng, tĩnh vật)", mon: "BÀI TẬP HÌNH HOẠ", truong: "", khung: "Giấy A2", cl: "Chì đen", phut: 210, yc: "Bố cục cân đối trên giấy.\nDựng hình đúng tỷ lệ, đúng đặc điểm mẫu.\nSáng tối rõ khối, có trọng tâm." },
  { ma: "kh", ten: "Ký hoạ, tĩnh vật · Xây dựng", mon: "BÀI TẬP KÝ HOẠ", truong: "ĐỀ XÂY DỰNG", khung: "Giấy A3", cl: "Chì đen", phut: 150, yc: "Bố cục cân đối, có trọng tâm.\nĐúng tỷ lệ và phối cảnh.\nNét rõ, dứt khoát." },
];
const MAU_NEN = "#111418", MAU_CHU = "#eceef1", MAU_PHU = "#a9b3c0", MAU_VIEN = "#3a414c";
const PHONG = '"Times New Roman", Tinos, "Liberation Serif", serif';
// Chia chữ thành dòng; mỗi mẩu là [chữ, đậm]
function chiaDong(x, mau, co, rong) {
  const dong = [[]]; let w = 0;
  mau.forEach(([chu, dam]) => String(chu).split(/(\n|\s+)/).forEach(t => {
    if (!t) return; if (t === "\n") { dong.push([]); w = 0; return; }
    x.font = `${dam ? 700 : 400} ${co}px ${PHONG}`; const tw = x.measureText(t).width;
    if (w + tw > rong && dong[dong.length - 1].length && t.trim()) { dong.push([]); w = 0; }
    if (!t.trim() && !dong[dong.length - 1].length) return;
    dong[dong.length - 1].push([t, dam, w]); w += tw;
  }));
  return dong;
}
/* d: { mau, ten, de, khung, cl, phut, yc, loai: "nha" | "lop", han: "yyyy-mm-dd" }, anh: <img>/canvas ảnh mẫu (không bắt buộc) */
export function veDe(cv, d, anh) {
  const m = MAU_DE.find(k => k.ma === d.mau) || MAU_DE[0], W = 1600, L = 90, x = cv.getContext("2d");
  const coAnh = anh && anh.width, rong = coAnh ? 830 : W - L * 2;
  const ve = that => {
    let y = 78;
    const giua = (t, co, dam, nghieng, buoc) => { x.font = `${nghieng ? "italic " : ""}${dam ? 700 : 400} ${co}px ${PHONG}`; x.textAlign = "center"; if (that) x.fillText(t, W / 2, y, W - L * 2); y += buoc; };
    const doan = (mau, thut = 0, co = 38) => { chiaDong(x, mau, co, rong - thut).forEach(ds => { if (that) { x.textAlign = "left"; ds.forEach(([t, dam, dx]) => { x.font = `${dam ? 700 : 400} ${co}px ${PHONG}`; x.fillText(t, L + thut + dx, y); }); } y += co * 1.38; }); };
    x.fillStyle = MAU_CHU;
    if (that) {
      x.font = `700 27px ${PHONG}`; x.textAlign = "left"; x.fillText("VẼ KHÔNG VUI", L, y);
      x.textAlign = "right"; x.fillText(d.loai === "lop" ? "BÀI TRÊN LỚP" : "BÀI VỀ NHÀ", W - L, y);
      x.fillRect(L, y + 14, W - L * 2, 1.5);
    }
    y += 78; giua(m.mon, 46, true, false, 44);
    const [nam, th, ng] = String(d.han || "").split("-");
    const phu = [m.truong, ng && `Hạn nộp ${+ng}/${+th}/${nam}`].filter(Boolean).join(" · "); if (phu) giua(phu, 28, false, false, 20);
    y += 46;
    x.font = `700 50px ${PHONG}`; chiaDong(x, [[`“${(d.ten || "Tên bài tập").toLocaleUpperCase("vi")}”`, true]], 50, W - L * 2).forEach(ds => giua(ds.map(t => t[0]).join("").trim(), 50, true, false, 60));
    y += 8; const dau = y;
    if (String(d.de || "").trim()) { doan([["Đề bài: ", true], [d.de.trim(), false]]); y += 10; }
    const tt = [["Khung hình", d.khung], ["Chất liệu", d.cl], ["Thời gian", d.phut ? `${d.phut} phút` : ""]].filter(t => String(t[1] || "").trim());
    tt.forEach(([a, b]) => doan([[a + ": ", true], [String(b).trim(), false]]));
    const yc = String(d.yc || "").split("\n").map(t => t.replace(/^\s*[-–•*]\s*/, "").trim()).filter(Boolean);
    if (yc.length) { y += 12; doan([["Yêu cầu:", true]]); yc.forEach(t => { if (that) { x.textAlign = "left"; x.font = `400 38px ${PHONG}`; x.fillText("–", L + 6, y); } doan([[t, false]], 40); }); }
    let day = y;
    if (coAnh) {
      const ox = L + rong + 40, ow = W - L - ox, k = Math.min(ow / anh.width, 760 / anh.height), aw = anh.width * k, ah = anh.height * k, oy = dau - 30;
      if (that) { x.drawImage(anh, ox + (ow - aw) / 2, oy, aw, ah); x.strokeStyle = MAU_VIEN; x.lineWidth = 1.5; x.strokeRect(ox + (ow - aw) / 2, oy, aw, ah); }
      day = Math.max(day, oy + ah + 30);
    }
    return day;
  };
  cv.width = W; cv.height = 1131;
  const cao = Math.max(1131, Math.ceil(ve(false) + 90));   // đề dài thì tờ đề cao thêm, không cắt chữ
  cv.height = cao; x.fillStyle = MAU_NEN; x.fillRect(0, 0, W, cao); ve(true);
  x.fillStyle = MAU_PHU; x.textAlign = "center"; x.font = `italic 400 24px ${PHONG}`; x.fillText("Hết", W / 2, cao - 40);
  return cv;
}
export function xuatDe(cv, gioiHan = 600000) {
  for (const q of [.9, .8, .7, .6, .5]) {
    let s = cv.toDataURL("image/webp", q); if (!s.startsWith("data:image/webp")) s = cv.toDataURL("image/jpeg", q);
    if (s.length <= gioiHan) return s;
  }
  throw Object.assign(new Error("Ảnh đề quá nặng, thử ảnh mẫu nhỏ hơn."), { code: "de/qua-nang" });
}
