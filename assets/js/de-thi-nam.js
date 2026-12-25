// ĐỀ THI CÁC NĂM — bố cục như Giáo trình: chọn trường bên trái, chọn đề bên phải, bấm vào thì mở tờ đề dựng bằng chữ.
import { DE_THI, TRUONG_DE, MON_DE, LUU_Y, CACH_CHAM } from "../../data/de-thi-nam.js?v=20261225d";
const so = n => String(n).replace(".", ",");
export const chuKhung = k => !k ? "" : k.k === "tron" ? `Hình tròn đường kính ${so(k.a)} cm` : k.k === "thang" ? `Hình thang cân, đáy lớn ${so(k.a)} cm, đáy nhỏ ${so(k.c)} cm, cao ${so(k.b)} cm`
  : `Hình ${k.k === "vuong" ? "vuông" : "chữ nhật"} ${so(k.a)} × ${so(k.b)} cm`;
// Hình khung đúng tỷ lệ, có ghi kích thước
export function hinhKhung(k) {
  if (!k) return "";
  const a = k.a, b = k.k === "tron" ? k.a : k.b, t = 150 / Math.max(a, b), w = a * t, h = b * t, x = 20, y = 14, chu = (px, py, s, xoay = "") => `<text x="${px}" y="${py}" text-anchor="middle"${xoay}>${s}</text>`;
  const hinh = k.k === "tron" ? `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${w / 2}"/><path d="M${x} ${y + h / 2}h${w}" class="do"/>`
    : k.k === "thang" ? `<path d="M${x} ${y + h}L${x + (a - k.c) / 2 * t} ${y}H${x + (a + k.c) / 2 * t}L${x + w} ${y + h}Z"/>` : `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  return `<svg class="dtn-khung" viewBox="0 0 ${w + 62} ${h + 40}" style="max-width:${Math.round(w + 62)}px" role="img" aria-label="${chuKhung(k)}">${hinh}
    ${k.k === "tron" ? chu(x + w / 2, y + h / 2 - 6, `Ø ${so(a)} cm`) : chu(x + w / 2, y + h + 18, so(a) + " cm") + chu(x + w + 14, y + h / 2, so(b) + " cm", ` transform="rotate(90 ${x + w + 14} ${y + h / 2})"`)}</svg>`;
}
export function taoDeThi(goc, { esc }) {
  let truong = TRUONG_DE[0].ma, khoi = "H", mon = "", mo = -1;
  const khoiCo = ma => ["H", "V"].filter(k => DE_THI.some(d => d.truong === ma && d.khoi === k));
  const luuY = d => [...((LUU_Y[d.truong] || {})[d.mon] || []), ...(d.mon === "pv" ? [] : d.mon === "yt" ? LUU_Y.chung.slice(1, 2) : LUU_Y.chung.slice(0, d.khung ? 3 : 2))];
  const cua = ma => DE_THI.map((d, i) => ({ ...d, i })).filter(d => d.truong === ma).sort((x, y) => y.nam - x.nam);
  const ds = () => cua(truong).filter(d => d.khoi === khoi && (!mon || d.mon === mon));
  const phu = d => [MON_DE[d.mon], chuKhung(d.khung) || (d.giay && "Giấy " + d.giay), d.phut && `${d.phut} phút`].filter(Boolean).join(" · ");
  const cham = d => { const c = !d.khongCham && (CACH_CHAM[d.truong] || {})[d.mon]; return !c ? "" : `<section class="dtn-cham"><h4>Cách chấm, thang 10</h4><table><tbody>${c.dong.map(([t, n]) => `<tr><th scope="row">${esc(t)}</th><td class="num">${so(n)}</td></tr>`).join("")}</tbody></table><p>${esc(c.ghi)} <a href="${esc(c.nguon)}" target="_blank" rel="noopener">Xem bản của trường ↗</a></p></section>`; };
  const lenDau = () => { const y = goc.getBoundingClientRect().top; if (y < 0) goc.scrollIntoView({ block: "start" }); };
  function to(d) {
    const t = TRUONG_DE.find(x => x.ma === d.truong), l = ds(), v = l.findIndex(x => x.i === d.i), dong = (a, b) => b ? `<p><b>${a}:</b> ${esc(b)}</p>` : "";
    const nut = (x, chu) => x ? `<button type="button" class="btn small" data-dtn-mo="${x.i}">${chu}</button>` : "<span></span>";
    return `<p class="dtn-ve"><button type="button" class="btn small" data-dtn-dong>‹ Danh sách đề</button></p>
      <article class="dtn-to" tabindex="-1" aria-labelledby="dtn-h"><p class="dtn-tren"><b>VẼ KHÔNG VUI</b><b class="num">${d.luyen ? "ĐỀ LUYỆN" : (d.thamKhao ? "ĐỀ THAM KHẢO " : "ĐỀ THI NĂM ") + d.nam}</b></p>
        <h2 id="dtn-h">${esc(MON_DE[d.mon])}</h2><p class="dtn-truong">${esc(t.day)} · Khối ${esc(d.khoi)}</p>
        <h3>${esc(d.ten)}</h3>
        <div class="dtn-nd${d.khung ? " co-khung" : ""}"><div><p><b>Đề bài:</b> ${esc(d.de)}</p>${dong("Khung hình", chuKhung(d.khung))}${dong("Khổ giấy", d.giay)}${dong("Chất liệu", d.cl)}${dong("Thời gian", d.phut && d.phut + " phút")}
          ${d.yc ? `<p><b>Yêu cầu:</b></p><ul>${d.yc.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${luuY(d).length ? `<p class="dtn-luuy"><b>Lưu ý:</b></p><ul>${luuY(d).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</div>${hinhKhung(d.khung)}</div>
        ${d.toGoc ? `<p class="dtn-tuong"><a class="btn small" href="${esc(d.nguon)}" target="_blank" rel="noopener">Mở tờ đề gốc của trường ↗</a></p>` : ""}
        ${d.tuong ? `<p class="dtn-tuong"><a class="btn small" href="https://drive.google.com/file/d/${d.tuong}/view" target="_blank" rel="noopener">${d.tuongGan ? "Xem tượng gần giống" : "Xem ảnh tượng"} ↗</a></p>` : ""}
        <p class="dtn-het">Hết</p></article>
      ${cham(d)}
      <p class="muted dtn-nguon">${d.tuong ? d.tuongGan ? "Kho ảnh của lớp chưa có đúng con tượng này, ảnh gắn kèm là con gần giống để luyện." : "Ảnh là tượng cùng mẫu trong kho của lớp, góc nhìn có thể khác phòng thi." : d.luyen ? "Đề luyện của lớp, không phải đề đã thi." : d.lop ? "Chép lại từ tệp đề của lớp, không phải bản chụp đề gốc."  : "Lớp chép lại gọn yêu cầu của đề, không phải bản chụp đề gốc."}${d.tuong || d.luyen || d.phut && (d.khung || d.giay) ? "" : " Mục nào nguồn không ghi thì để trống."} ${d.nguon ? `<a href="${esc(d.nguon)}" target="_blank" rel="noopener">Xem nguồn ↗</a>` : ""}</p>
      <nav class="dtn-chuyen" aria-label="Chuyển đề">${nut(l[v - 1], "‹ Đề trước")}${nut(l[v + 1], "Đề sau ›")}</nav>`;
  }
  function danhSach() {
    const all = cua(truong).filter(d => d.khoi === khoi), kc = khoiCo(truong), ghi = TRUONG_DE.find(t => t.ma === truong).ghi, monCo = Object.keys(MON_DE).filter(m => all.some(d => d.mon === m)), l = ds(), nam = [...new Set(l.map(d => d.nam))];
    return `${kc.length > 1 ? `<div class="dtn-khoi" role="group" aria-label="Chọn khối">${kc.map(k => `<button type="button" data-dtn-khoi="${k}" aria-pressed="${k === khoi}">Khối ${k}<small class="num">${cua(truong).filter(d => d.khoi === k).length} đề</small></button>`).join("")}</div>` : ""}${ghi ? `<p class="muted dtn-ghi">${esc(ghi)}</p>` : ""}${monCo.length > 1 ? `<div class="tabs nho" role="group" aria-label="Lọc theo môn"><button class="tab" type="button" data-dtn-mon="" aria-pressed="${!mon}" aria-selected="${!mon}">Tất cả · ${all.length}</button>${monCo.map(m => `<button class="tab" type="button" data-dtn-mon="${m}" aria-pressed="${mon === m}" aria-selected="${mon === m}">${MON_DE[m]} · ${all.filter(d => d.mon === m).length}</button>`).join("")}</div>` : ""}
      ${nam.map(n => `<section class="dtn-nam"><h2 class="num">${n ? "Năm " + n : `Đề luyện của lớp · ${l.filter(d => !d.nam).length} đề`}</h2><ul>${l.filter(d => d.nam === n).map(d => `<li><button type="button" class="dtn-dong" data-dtn-mo="${d.i}"><span><b>${esc(d.ten)}</b><small>${esc(phu(d))}</small></span>${d.thamKhao ? '<i class="chip line">Tham khảo</i>' : ""}<span aria-hidden="true">›</span></button></li>`).join("")}</ul></section>`).join("")}`;
  }
  function ve() {
    const d = mo >= 0 ? { ...DE_THI[mo], i: mo } : null;
    goc.innerHTML = `<div class="gt-wrap dtn-wrap${d ? " dtn-doc" : ""}"><aside class="gt-side"><div class="gt-mon" role="navigation" aria-label="Chọn trường">${TRUONG_DE.map(t => `<button class="gt-mon-nut" type="button" data-dtn-truong="${t.ma}" aria-pressed="${t.ma === truong}"><b>${esc(t.ten)}</b><small class="num">${cua(t.ma).length} đề</small></button>`).join("")}</div></aside>
      <div class="gt-main">${d ? to(d) : danhSach()}</div></div>`;
    goc.querySelectorAll("[data-dtn-truong]").forEach(b => b.onclick = () => { truong = b.dataset.dtnTruong; const k = khoiCo(truong); if (!k.includes(khoi)) khoi = k[0]; mon = ""; mo = -1; ve(); goc.querySelector(`[data-dtn-truong="${truong}"]`).focus({ preventScroll: true }); });
    goc.querySelectorAll("[data-dtn-khoi]").forEach(b => b.onclick = () => { khoi = b.dataset.dtnKhoi; mon = ""; ve(); goc.querySelector(`[data-dtn-khoi="${khoi}"]`).focus({ preventScroll: true }); });
    goc.querySelectorAll("[data-dtn-mon]").forEach(b => b.onclick = () => { mon = b.dataset.dtnMon; ve(); goc.querySelector(`[data-dtn-mon="${mon}"]`).focus({ preventScroll: true }); });
    goc.querySelectorAll("[data-dtn-mo]").forEach(b => b.onclick = () => { mo = +b.dataset.dtnMo; ve(); goc.querySelector(".dtn-to").focus({ preventScroll: true }); lenDau(); });
    const x = goc.querySelector("[data-dtn-dong]"); if (x) x.onclick = () => { const cu = mo; mo = -1; ve(); goc.querySelector(`[data-dtn-mo="${cu}"]`)?.focus({ preventScroll: true }); goc.querySelector(`[data-dtn-mo="${cu}"]`)?.scrollIntoView({ block: "center" }); };
    goc.querySelector('.gt-mon-nut[aria-pressed="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  return { ve };
}
