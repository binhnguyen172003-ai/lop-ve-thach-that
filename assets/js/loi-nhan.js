// Lời nhắn hằng ngày cho học viên, viết như anh chị nhắn tin: vắng buổi, nợ bài, còn bao nhiêu ngày thi.
// Không có gì cần nhắc thì trả null (không làm phiền).
const THU = ["Chủ nhật", "thứ 2", "thứ 3", "thứ 4", "thứ 5", "thứ 6", "thứ 7"];
export const tenGoi = ten => String(ten || "").trim().split(/\s+/).pop() || "em";
// vang: "yyyy-MM-dd" buổi vắng gần nhất (không phép), hom: hôm nay "yyyy-MM-dd"
export function loiNhanAnh({ ten, vang, hom, noBai = [], conNgay, namThi }) {
  if (!vang && !noBai.length) return null;
  const cau = ["Hello " + tenGoi(ten) + "!"];
  if (vang) {
    const lech = Math.round((Date.parse(hom) - Date.parse(vang)) / 864e5);
    const luc = lech === 0 ? "hôm nay" : lech === 1 ? "hôm qua" : THU[new Date(vang + "T12:00:00").getDay()] + " vừa rồi";
    cau.push(`Buổi ${luc} anh không thấy em đi học, có việc gì thì nhắn anh một câu nhé.`);
  }
  if (noBai.length === 1) cau.push(`Em còn nợ anh bài "${noBai[0]}", làm xong gửi sớm cho anh nhé.`);
  else if (noBai.length > 1) cau.push(`Em đang nợ anh ${noBai.length} bài (${noBai.slice(0, 3).map(t => `"${t}"`).join(", ")}${noBai.length > 3 ? "…" : ""}), cố gửi sớm cho anh nhé.`);
  if (conNgay > 0) cau.push(conNgay <= 120 ? `Còn ${conNgay} ngày nữa là thi rồi đấy, giữ nhịp đều nha.` : `Còn ${conNgay} ngày nữa là tới kỳ thi ${namThi}, đi học đều từ giờ thì về sau nhàn lắm.`);
  cau.push((noBai.length ? "Nhớ gửi bài tập sớm giúp anh nhé. " : "") + "Có gì thắc mắc thì nhắn Messenger cho anh.");
  return cau.join(" ");
}
