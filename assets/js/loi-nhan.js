// Lời nhắn cho học viên, viết như anh chị nhắn tin.
// Sáng sớm và buổi tối: luôn có một lời nhắn (nhắc nộp bài, đi học đều).
// Trong ngày: chỉ nhắn khi có chuyện (vắng buổi có điểm danh "vắng", nợ bài, điểm đang thấp).
// Buổi chưa được điểm danh thì không bao giờ nói "anh không thấy em đi học".
const THU = ["Chủ nhật", "thứ 2", "thứ 3", "thứ 4", "thứ 5", "thứ 6", "thứ 7"];
export const tenGoi = ten => String(ten || "").trim().split(/\s+/).pop() || "em";
export const buoiCua = gio => gio >= 5 && gio < 11 ? "sang" : gio >= 18 && gio < 24 ? "toi" : "";
// vang: "yyyy-MM-dd" buổi bị điểm danh vắng (không phép) gần nhất; diemTB: điểm trung bình các bài gần đây (null nếu chưa có)
export function loiNhanAnh({ ten, vang, hom, noBai = [], conNgay, namThi, buoi = "", diemTB = null, diemDat = 7.5 }) {
  const thap = diemTB !== null && diemTB < diemDat;
  if (!buoi && !vang && !noBai.length && !thap) return null;
  const goi = tenGoi(ten);
  const cau = [buoi === "sang" ? `Chào buổi sáng ${goi}!` : buoi === "toi" ? `Tối rồi, ${goi} ơi!` : `Hello ${goi}!`];
  if (vang) {
    const lech = Math.round((Date.parse(hom) - Date.parse(vang)) / 864e5);
    const luc = lech === 0 ? "hôm nay" : lech === 1 ? "hôm qua" : THU[new Date(vang + "T12:00:00").getDay()] + " vừa rồi";
    cau.push(`Buổi ${luc} anh không thấy em đi học, có việc gì thì nhắn anh một câu nhé.`);
  }
  if (noBai.length === 1) cau.push(`Em còn nợ anh bài "${noBai[0]}", làm xong gửi sớm cho anh nhé.`);
  else if (noBai.length > 1) cau.push(`Em đang nợ anh ${noBai.length} bài (${noBai.slice(0, 3).map(t => `"${t}"`).join(", ")}${noBai.length > 3 ? "…" : ""}), cố gửi sớm cho anh nhé.`);
  else if (buoi === "sang") cau.push("Hôm nay nhớ nộp bài đúng hạn và đi học đều nha.");
  else if (buoi === "toi") cau.push("Tối nay dành chút thời gian làm bài, xong thì nộp luôn cho anh nha.");
  if (thap) cau.push(`Điểm mấy bài gần đây của em đang khoảng ${String(Math.round(diemTB * 10) / 10).replace(".", ",")}, chưa tới mức ${String(diemDat).replace(".", ",")} anh mong, cố gắng đi học đều để anh kèm thêm nhé.`);
  if (conNgay > 0) cau.push(conNgay <= 120 ? `Còn ${conNgay} ngày nữa là thi rồi đấy, giữ nhịp đều nha.` : `Còn ${conNgay} ngày nữa là tới kỳ thi ${namThi}, đi học đều từ giờ thì về sau nhàn lắm.`);
  if (noBai.length) cau.push("Nhớ gửi bài tập sớm giúp anh nhé.");
  cau.push("Có gì thắc mắc, yếu phần nào hay chưa hiểu phần nào thì nhắn riêng anh qua Messenger để anh hỗ trợ kịp thời.");
  return cau.join(" ");
}
