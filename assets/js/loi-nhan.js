// Lời nhắn cho học viên, viết như anh chị nhắn tin.
// Sáng sớm và buổi tối: luôn có một lời nhắn (nhắc nộp bài, đi học đều).
// Trong ngày: chỉ nhắn khi có chuyện (vắng buổi có điểm danh "vắng", nợ bài, điểm đang thấp).
// Buổi chưa được điểm danh thì không bao giờ nói "anh không thấy em đi học".
const THU = ["Chủ nhật", "thứ 2", "thứ 3", "thứ 4", "thứ 5", "thứ 6", "thứ 7"];
export const tenGoi = ten => String(ten || "").trim().split(/\s+/).pop() || "em";
export const buoiCua = gio => gio >= 5 && gio < 11 ? "sang" : gio >= 18 && gio < 24 ? "toi" : "";
// vang: "yyyy-MM-dd" buổi bị điểm danh vắng (không phép) gần nhất; diemTB: điểm trung bình các bài gần đây (null nếu chưa có)
export function loiNhanAnh({ ten, vang, hom, noBai = [], conNgay, buoi = "", diemTB = null, diemDat = 7.5 }) {
  const thap = diemTB !== null && diemTB < diemDat;
  if (!buoi && !vang && !noBai.length && !thap) return null;
  const goi = tenGoi(ten);
  const cau = [];
  if (vang) {
    const lech = Math.round((Date.parse(hom) - Date.parse(vang)) / 864e5);
    cau.push(`${lech === 0 ? "Hôm nay" : lech === 1 ? "Hôm qua" : THU[new Date(vang + "T12:00:00").getDay()].replace("thứ", "Thứ") + " vừa rồi"} em vắng, có việc gì thì nhắn anh.`);
  }
  if (noBai.length === 1) cau.push(`Em còn thiếu bài "${noBai[0]}", làm xong nộp cho anh.`);
  else if (noBai.length > 1) cau.push(`Em còn thiếu ${noBai.length} bài: ${noBai.slice(0, 3).join(", ")}${noBai.length > 3 ? "…" : ""}. Làm xong bài nào nộp bài đó.`);
  else if (buoi === "sang") cau.push("Hôm nay nhớ làm bài và nộp đúng hạn nhé.");
  else if (buoi === "toi") cau.push("Tối nay làm bài rồi nộp cho anh nhé.");
  if (thap) cau.push(`Mấy bài gần đây em được khoảng ${String(Math.round(diemTB * 10) / 10).replace(".", ",")} điểm, cần lên ${String(diemDat).replace(".", ",")}. Đi học đều để anh chữa thêm.`);
  if (conNgay > 0) cau.push(`Còn ${conNgay} ngày nữa thi.`);
  if (vang || noBai.length || thap) cau.push("Chỗ nào chưa hiểu thì hỏi anh.");
  return `${goi} ơi. ${cau.join(" ")}`;
}
