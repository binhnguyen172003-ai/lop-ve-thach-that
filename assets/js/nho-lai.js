// "Nhớ lại nhanh" đầu mỗi buổi: hỏi lại lỗi hay gặp của buổi trước và cách sửa lỗi em hay mắc.
// Câu hỏi và đáp án lấy nguyên từ giáo trình (Lưu ý → Lỗi hay gặp) và sổ lỗi. Buổi nào trả lời sai thì nhớ trên máy này và hỏi lại cho tới khi đúng; không ghi lên máy chủ.
const loiCua = b => ((b.luuY || []).find(y => y[0] === "Lỗi hay gặp") || [])[1] || "";
const xao = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const lap = (dung, khac, rnd) => { const sai = xao([...new Set(khac)].filter(x => x && x !== dung), rnd).slice(0, 2); return sai.length === 2 ? xao([dung, ...sai], rnd) : null; };
// ds: các buổi của môn; i: buổi đang mở; xong: { id: thời điểm }; loi: lỗi em hay mắc nhất ({ ma, ten, sua } hoặc null); LOI: mọi lỗi
export function taoCauHoi(ds, i, { xong = {}, sai = [], loi = null, LOI = [], rnd = Math.random } = {}) {
  const truoc = ds.slice(0, i).filter(loiCua), gan = truoc.at(-1), cu = truoc.slice(0, -1), daHoc = cu.filter(b => xong[b.id]), cau = [];
  const hoi = b => { // đáp án sai lấy ở các buổi gần đó để không lộ ngay
    const vt = ds.indexOf(b), dap = lap(loiCua(b), ds.map((x, k) => [Math.abs(k - vt), loiCua(x)]).filter(x => x[1]).sort((x, y) => x[0] - y[0]).slice(0, 7).map(x => x[1]), rnd);
    if (dap) cau.push({ hoi: `Vẽ ${b.ten.charAt(0).toLowerCase() + b.ten.slice(1)}, anh chị dặn tránh lỗi nào?`, dap, dung: loiCua(b), buoi: b.id, nhan: b.nhan }); };
  if (gan) hoi(gan);
  const daSai = cu.filter(b => sai.includes(b.id)), xa = daSai.length ? daSai : daHoc.length ? daHoc : cu;   // câu từng trả lời sai được hỏi lại trước
  if (xa.length) hoi(xa[Math.floor(rnd() * xa.length)]);
  if (loi) { const dap = lap(loi.sua, LOI.map(l => l.sua), rnd); if (dap) cau.push({ hoi: `Em hay mắc lỗi "${loi.ten.toLowerCase()}". Sửa thế nào?`, dap, dung: loi.sua }); }
  return cau;
}
