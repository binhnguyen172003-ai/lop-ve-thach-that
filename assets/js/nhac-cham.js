// THƯ NHẮC BẠN CHẬM BÀI (Gmail). Máy chủ gửi khoảng 6h sáng, quản lý bật tắt ở Bài tập → Kiểm tra bài → Cần nhắc (giaotrinh/_nhacbai: { bat, tu }).
// Mỗi đợt chậm chỉ gửi ở các mốc dưới đây, không gửi mỗi ngày. Code.gs (tinhCham, thuCham) giữ cùng nội dung, có bài thử so hai bên.
export const MOC_CHAM = [3, 7, 14, 21, 28];
const lech = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
// Tính từ lần cuối em nộp bài hoặc báo đã vẽ. Mới vào lớp, vừa hết tạm nghỉ, hoặc mới bật nhắc thì tính từ ngày đó. Ngày lớp nghỉ không tính.
export function tinhCham({ hom, tu = "", nop = [], ve = [], vao = "", hocLai = [], ngayNghi = [] }) {
  const co = [...nop, ...ve].filter(d => d && d <= hom).sort().pop() || "", cuoi = [co, tu, vao, ...hocLai].filter(d => d && d <= hom).sort().pop() || ""; if (!cuoi) return null;
  const n = lech(cuoi, hom), tinh = n - ngayNghi.filter(d => d > cuoi && d <= hom).length;
  return { cuoi, n: co ? lech(co, hom) : 0, moc: MOC_CHAM.filter(m => m <= tinh).pop() || 0 };   // n = 0: em chưa nộp bài nào trên web
}
// buoi: { mon, nhan, ten, nha: [] } bài tiếp theo trong giáo trình; noBai: tên bài giao riêng đã quá hạn; diHoc: 7 ngày gần đây có đi học
export function thuCham({ ten, moc, n = 0, diHoc = false, buoi = null, noBai = [], conNgay = 0 }) {
  const goi = String(ten || "").trim().split(/\s+/).pop() || "em", lau = n ? n + " ngày rồi" : "Từ lúc vào lớp tới giờ";
  const nha = ((buoi && buoi.nha) || []).filter(Boolean).slice(0, 4), bai = buoi ? buoi.mon + ", " + buoi.nhan.toLowerCase() + ": " + buoi.ten + (nha.length ? "\n" + nha.map(x => "- " + x).join("\n") : "") : "Bài đang học dở trong mục Giáo trình.";
  const no = noBai.length ? "\n\nEm còn thiếu " + noBai.length + " bài đã giao: " + noBai.slice(0, 4).join(", ") + (noBai.length > 4 ? "…" : "") + "." : "", thi = conNgay > 0 && conNgay <= 200 ? "\n\nCòn " + conNgay + " ngày nữa thi." : "";
  if (moc >= 14) return { tieuDe: goi + " ơi, em đang vướng gì không?",
    noiDung: goi + " ơi.\n\n" + lau + " anh chưa nhận được bài của em. Em bận học ở trường, thấy bài khó hay thiếu hoạ cụ thì trả lời thư này hoặc nhắn anh, anh xếp lại bài cho vừa sức.\n\nMuốn học tiếp thì hôm nay làm trước một bài:\n" + bai + "\n\nNộp xong anh xem rồi chỉ bài tiếp theo." };
  if (moc >= 7) return { tieuDe: goi + " ơi, em đang chậm bài 1 tuần",
    noiDung: goi + " ơi.\n\n" + (diHoc ? "Em vẫn đi học nhưng " + (n ? n + " ngày rồi" : "tới giờ") + " chưa nộp bài về nhà." : lau + " anh chưa nhận được bài của em.") + " Chưa đủ bài về nhà thì chưa lên chuyên đề mới được, để càng lâu càng chậm hơn các bạn." + no
      + "\n\nTuần này em làm theo thứ tự:\n1. Hôm nay làm một bài trước, xong nộp luôn.\n2. Từ mai mỗi ngày làm một bài còn thiếu.\n3. Bài nào khó thì mang tới lớp, anh chữa cho.\n\nBài làm hôm nay:\n" + bai + thi };
  return { tieuDe: goi + " ơi, hôm nay làm bài nhé",
    noiDung: goi + " ơi.\n\n" + (diHoc ? "Em vẫn đi học nhưng " + (n ? n + " ngày rồi" : "tới giờ") + " chưa nộp bài về nhà." : lau + " anh chưa nhận được bài của em.") + " Hôm nay em làm bài này cho kịp tiến độ:\n" + bai + no + "\n\nXong thì chụp ảnh nộp lên web. Chưa xong hẳn cũng nộp, anh xem rồi chỉ tiếp." + thi };
}
