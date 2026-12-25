// ĐỀ THI CÁC NĂM. Điện thoại: chọn trường một lần rồi gập lại, hai năm mới nhất mở sẵn, năm cũ và đề luyện gập. Máy tính: cột trường bên trái.
// Trường đang chọn và đề đã làm nhớ trên máy của em (localStorage), không gửi đi đâu.
import { DE_THI, TRUONG_DE, MON_DE, LUU_Y, CACH_CHAM, THE_THUC } from "../../data/de-thi-nam.js?v=20261225z";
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
export function taoDeThi(goc, { esc, thi }) {   // thi: { batDau(đề, phút) } của thi-thu.js, không có thì ẩn nút Vào phòng thi
  const doc = (k, md) => { try { return JSON.parse(localStorage.getItem(k)) ?? md; } catch (e) { return md; } }, ghiMay = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const nho = doc("dtn-chon", null), lam = new Set(doc("dtn-lam", [])), khoa = d => [d.truong, d.nam, d.mon, d.ten].join("|"), BAC = 6;   // BAC: sáu trường đầu là miền Bắc
  const cuNho = nho && TRUONG_DE.some(t => t.ma === nho.t);
  let truong = cuNho ? nho.t : TRUONG_DE[0].ma, khoi = cuNho && nho.k === "V" ? "V" : "H", mon = "", mo = -1, moTruong = !cuNho, tim = "", tuChon = cuNho;   // tuChon: em đã tự bấm khối; chưa bấm thì mở khối nhiều đề hơn của trường
  const khoiCo = ma => ["H", "V"].filter(k => DE_THI.some(d => d.truong === ma && d.khoi === k));
  const luuY = d => [...((LUU_Y[d.truong] || {})[d.mon] || []), ...(d.mon === "pv" ? [] : d.mon === "yt" ? LUU_Y.chung.slice(1, 2) : LUU_Y.chung.slice(0, d.khung ? 3 : 2))];
  const nhoChon = () => ghiMay("dtn-chon", { t: truong, k: khoi }), bo = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
  const cua = ma => DE_THI.map((d, i) => ({ ...d, i })).filter(d => d.truong === ma).sort((x, y) => y.nam - x.nam);
  const ds = () => cua(truong).filter(d => d.khoi === khoi && (!mon || d.mon === mon));
  const phu = d => [MON_DE[d.mon], chuKhung(d.khung) || (d.giay && "Giấy " + d.giay), d.phut && `${d.phut} phút`].filter(Boolean).join(" · ");
  const cham = d => { const c = !d.khongCham && (CACH_CHAM[d.truong] || {})[d.mon]; return !c ? "" : `<details class="dtn-cham"><summary>Trường chấm đề này thế nào? <small>Thang 10</small></summary><table><tbody>${c.dong.map(([t, n]) => `<tr><th scope="row">${esc(t)}</th><td class="num">${so(n)}</td></tr>`).join("")}</tbody></table><p>${esc(c.ghi)} <a href="${esc(c.nguon)}" target="_blank" rel="noopener">Xem bản của trường ↗</a></p></details>`; };
  const lenDau = () => { const y = goc.getBoundingClientRect().top; if (y < 0) goc.scrollIntoView({ block: "start" }); };
  // Thể thức thi: theo bảng THE_THUC; môn chưa có thì lấy số phút, khổ giấy của đề thật gần nhất. Không nguồn nào ghi thì để 0, em tự chọn giờ.
  const theThuc = (ma, k) => Object.keys(MON_DE).filter(m => m !== "pv").map(m => { const co = THE_THUC.find(t => t.truong === ma && t.khoi === k && t.mon === m), l = cua(ma).filter(d => d.khoi === k && d.mon === m), that = l.filter(d => !d.luyen); return l.length && (co || { mon: m, phut: that.find(d => d.phut)?.phut || 0, giay: that.find(d => d.giay)?.giay || "" }); }).filter(Boolean);
  const GHEP = " ++ ";   // Xây dựng thi hai bài liền trong một buổi: ghép một đề tĩnh vật với một đề phác thảo (khối V) hoặc bố cục (khối H)
  const ghep = (a, b) => ({ truong: a.truong, nam: 0, luyen: true, ghep: true, mon: b.mon, khoi: b.khoi, ten: b.ten, de: "", bai: [a.de, b.de], cl: a.cl, giay: "A3", phut: 240, chang: 120, ma2: khoa(a) + GHEP + khoa(b) });
  const maDe = d => d.ma2 || khoa(d), theoMa = m => { const v = String(m || "").split(GHEP).map(x => DE_THI.find(d => khoa(d) === x)); return v.includes(undefined) ? undefined : v[1] ? ghep(v[0], v[1]) : v[0]; };
  // Bốc đề: ưu tiên đề chưa làm. Hình hoạ thì ưu tiên đề có ảnh tượng hoặc tờ mẫu để ở nhà cũng vẽ được
  function boc(ma, k, m) {
    const ngau = l => { const con = l.filter(d => !lam.has(khoa(d))), c = con.length ? con : l; return c[Math.floor(Math.random() * c.length)]; }, l = cua(ma).filter(d => d.khoi === k && d.mon === m);
    if (ma === "huce") { const v = cua(ma).filter(d => d.khoi === "V" && !/^câu 1/i.test(d.de)), tv = v.filter(d => /tĩnh vật/i.test(d.de)), hai = k === "V" ? v.filter(d => !/tĩnh vật/i.test(d.de)) : l; if (tv.length && hai.length) return ghep(ngau(tv), ngau(hai)); }
    const co = m === "hh" ? l.filter(d => d.tuong || d.toGoc) : []; return ngau(co.length ? co : l);
  }
  // Tờ đề, dùng chung cho trang đọc đề và phòng thi
  function giay(d) {
    const t = TRUONG_DE.find(x => x.ma === d.truong), dong = (a, b) => b ? `<p><b>${a}:</b> ${esc(b)}</p>` : "";
    return `<article class="dtn-to" tabindex="-1" aria-labelledby="dtn-h"><p class="dtn-tren"><b>VẼ KHÔNG VUI</b><b class="num">${d.ghep ? "HAI BÀI LIỀN" : d.luyen ? "ĐỀ LUYỆN" : (d.thamKhao ? "ĐỀ THAM KHẢO " : "ĐỀ THI NĂM ") + d.nam}</b></p>
        <h2 id="dtn-h">${esc(MON_DE[d.mon])}</h2><p class="dtn-truong">${esc(t.day)} · Khối ${esc(d.khoi)}</p>
        <h3>${esc(d.ten)}</h3>
        <div class="dtn-nd${d.khung ? " co-khung" : ""}"><div>${d.bai ? d.bai.map((x, i) => `<p><b>Bài ${i + 1} (${d.chang} phút):</b> ${esc(x)}</p>`).join("") : `<p><b>Đề bài:</b> ${esc(d.de)}</p>`}${dong("Khung hình", chuKhung(d.khung))}${dong("Khổ giấy", d.giay)}${dong("Chất liệu", d.cl)}${dong("Thời gian", d.phut && d.phut + " phút")}
          ${d.yc ? `<p><b>Yêu cầu:</b></p><ul>${d.yc.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${luuY(d).length ? `<p class="dtn-luuy"><b>Lưu ý:</b></p><ul>${luuY(d).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</div>${hinhKhung(d.khung)}</div>
        ${d.toGoc ? `<p class="dtn-tuong"><a class="btn small" href="${esc(d.nguon)}" target="_blank" rel="noopener">Mở tờ đề gốc của trường ↗</a></p>` : ""}
        ${d.tuong ? `<p class="dtn-tuong"><a class="btn small" href="https://drive.google.com/file/d/${d.tuong}/view" target="_blank" rel="noopener">${d.tuongGan ? "Xem tượng gần giống" : "Xem ảnh tượng"} ↗</a></p>` : ""}
        <p class="dtn-het">Hết</p></article>`;
  }
  function to(d) {
    const l = tim ? [] : ds(), v = l.findIndex(x => x.i === d.i);
    const nut = (x, chu) => x ? `<button type="button" class="btn small" data-dtn-mo="${x.i}">${chu}</button>` : "<span></span>";
    return `<p class="dtn-ve"><button type="button" class="btn small" data-dtn-dong>‹ Danh sách đề</button></p>
      ${giay(d)}
      ${thi ? `<div class="tt-moi"><b>Thi thử đề này</b><span>${(d.phut ? [d.phut] : [120, 180, 240]).map(p => `<button type="button" class="btn primary" data-dtn-thi="${p}">${d.phut ? "Vào phòng thi · " : ""}${p} phút</button>`).join("")}</span></div>` : ""}
      <p class="dtn-lam"><button type="button" class="btn" data-dtn-lam aria-pressed="${lam.has(khoa(d))}">${lam.has(khoa(d)) ? "✓ Đã làm đề này" : "Đánh dấu đã làm"}</button></p>
      ${cham(d)}
      <p class="muted dtn-nguon">${d.tuong ? d.tuongGan ? "Kho ảnh của lớp chưa có đúng con tượng này, ảnh gắn kèm là con gần giống để luyện." : "Ảnh là tượng cùng mẫu trong kho của lớp, góc nhìn có thể khác phòng thi." : d.luyen ? "Đề luyện của lớp, không phải đề đã thi." : d.lop ? "Chép lại từ tệp đề của lớp, không phải bản chụp đề gốc."  : "Lớp chép lại gọn yêu cầu của đề, không phải bản chụp đề gốc."}${d.tuong || d.luyen || d.phut && (d.khung || d.giay) ? "" : " Mục nào nguồn không ghi thì để trống."} ${d.nguon ? `<a href="${esc(d.nguon)}" target="_blank" rel="noopener">Xem nguồn ↗</a>` : ""}</p>
      <nav class="dtn-chuyen" aria-label="Chuyển đề">${nut(l[v - 1], "‹ Đề trước")}${nut(l[v + 1], "Đề sau ›")}</nav>`;
  }
  const dongDe = (d, coTruong) => `<li><button type="button" class="dtn-dong${lam.has(khoa(d)) ? " lam" : ""}" data-dtn-mo="${d.i}"><span><b>${esc(d.ten)}</b><small>${coTruong ? esc(TRUONG_DE.find(t => t.ma === d.truong).ten) + (d.nam ? " " + d.nam : "") + " · " : ""}${esc(phu(d))}</small></span>${lam.has(khoa(d)) ? '<i class="chip dtn-xong">Đã làm</i>' : d.thamKhao ? '<i class="chip line">Tham khảo</i>' : ""}<span aria-hidden="true">›</span></button></li>`;
  function ketQua() {
    const tu = bo(tim).split(/\s+/).filter(Boolean), l = DE_THI.map((d, i) => ({ ...d, i })).filter(d => { const x = bo([d.ten, d.de, d.nam || "luyen", MON_DE[d.mon], TRUONG_DE.find(t => t.ma === d.truong).ten].join(" ")); return tu.every(t => x.includes(t)); }).sort((a, b) => b.nam - a.nam);
    return l.length ? `<p class="muted dtn-dem">${l.length} đề khớp${l.length > 30 ? ", hiện 30 đề đầu. Gõ thêm chữ để lọc kỹ hơn" : ""}</p><ul class="dtn-ds">${l.slice(0, 30).map(d => dongDe(d, true)).join("")}</ul>` : `<p class="muted dtn-dem">Chưa có đề nào khớp. Em thử gõ ngắn hơn, ví dụ “hoa sen” hoặc “2024”.</p>`;
  }
  function danhSach() {
    const all = cua(truong).filter(d => d.khoi === khoi), kc = khoiCo(truong), ghi = TRUONG_DE.find(t => t.ma === truong).ghi, monCo = Object.keys(MON_DE).filter(m => all.some(d => d.mon === m)), l = ds(), nam = [...new Set(l.map(d => d.nam))], xong = l.filter(d => lam.has(khoa(d))).length, thu = 2;
    const tt = thi ? theThuc(truong, khoi) : [];
    return `${kc.length > 1 ? `<div class="dtn-khoi" role="group" aria-label="Chọn khối">${kc.map(k => `<button type="button" data-dtn-khoi="${k}" aria-pressed="${k === khoi}">Khối ${k}<small class="num">${cua(truong).filter(d => d.khoi === k).length} đề</small></button>`).join("")}</div>` : ""}${tt.length ? `<section class="tt-truong" aria-label="Thi thử theo trường"><h2>Thi thử như thi thật</h2><p class="muted">Chọn môn, web bốc ngẫu nhiên một đề và bấm giờ đúng thể thức ${esc(TRUONG_DE.find(t => t.ma === truong).ten)}.</p>
      <div class="tt-mon">${tt.map(m => `<button type="button" class="btn primary" data-dtn-boc="${m.mon}"><span>${esc(m.ten || MON_DE[m.mon])}</span><small class="num">${m.phut ? m.phut + " phút" : "Chọn giờ"}${m.giay ? " · " + esc(m.giay) : ""}</small></button>`).join("")}</div></section>` : ""}${monCo.length > 1 ? `<div class="tabs nho" role="group" aria-label="Lọc theo môn"><button class="tab" type="button" data-dtn-mon="" aria-pressed="${!mon}" aria-selected="${!mon}">Tất cả</button>${monCo.map(m => `<button class="tab" type="button" data-dtn-mon="${m}" aria-pressed="${mon === m}" aria-selected="${mon === m}">${MON_DE[m]}</button>`).join("")}</div>` : ""}
      <div class="dtn-luyen"><p>Em đã làm <b class="num">${xong}/${l.length}</b> đề</p></div>
      ${nam.map((n, k) => `<details class="dtn-nam"${k < thu && n ? " open" : ""}><summary><h2 class="num">${n ? "Năm " + n : "Đề luyện của lớp"}</h2><small class="num">${l.filter(d => d.nam === n).length} đề</small></summary><ul class="dtn-ds">${l.filter(d => d.nam === n).map(d => dongDe(d)).join("")}</ul></details>`).join("")}
      ${ghi ? `<details class="dtn-nam dtn-ghi"><summary><h2>Trường này thi thế nào?</h2></summary><p>${esc(ghi)}</p></details>` : ""}`;
  }
  function ve() {
    const d = mo >= 0 ? { ...DE_THI[mo], i: mo } : null;
    const ten = TRUONG_DE.find(t => t.ma === truong).ten, nutT = t => `<button class="gt-mon-nut" type="button" data-dtn-truong="${t.ma}" aria-pressed="${t.ma === truong}"><b>${esc(t.ten)}</b><small class="num">${cua(t.ma).length} đề</small></button>`;
    goc.innerHTML = `<div class="gt-wrap dtn-wrap${d ? " dtn-doc" : ""}${moTruong ? " mo-truong" : ""}${tim ? " dang-tim" : ""}"><aside class="gt-side">
      <label class="dtn-tim"><input type="search" id="dtn-tim" aria-label="Tìm đề" placeholder="Tìm đề: hoa sen, 2024, Xây dựng…" value="${esc(tim).replace(/"/g, "&quot;")}" autocomplete="off"></label>
      <button type="button" class="dtn-doi" data-dtn-doi aria-expanded="${moTruong}"><span><small>Trường em thi</small><b>${esc(ten)}</b></span><i>${moTruong ? "Đóng" : "Đổi trường"}</i></button>
      <div class="gt-mon" role="navigation" aria-label="Chọn trường"><p class="dtn-vung">Miền Bắc</p>${TRUONG_DE.slice(0, BAC).map(nutT).join("")}<p class="dtn-vung">Miền Trung, miền Nam</p>${TRUONG_DE.slice(BAC).map(nutT).join("")}</div></aside>
      <div class="gt-main">${d ? to(d) : tim ? ketQua() : danhSach()}</div></div>`;
    gan();
  }
  function gan() {
    const o = goc.querySelector("#dtn-tim"); let hen; o.oninput = () => { clearTimeout(hen); hen = setTimeout(() => { tim = o.value.trim(); mo = -1; const w = goc.querySelector(".dtn-wrap"); w.classList.toggle("dang-tim", !!tim); w.classList.remove("dtn-doc"); goc.querySelector(".gt-main").innerHTML = tim ? ketQua() : danhSach(); ganChinh(); }, 160); };
    goc.querySelector("[data-dtn-doi]").onclick = () => { moTruong = !moTruong; ve(); goc.querySelector("[data-dtn-doi]").focus({ preventScroll: true }); };
    goc.querySelectorAll("[data-dtn-truong]").forEach(b => b.onclick = () => { truong = b.dataset.dtnTruong; const k = khoiCo(truong); if (!tuChon || !k.includes(khoi)) khoi = [...k].sort((a, b) => cua(truong).filter(d => d.khoi === b).length - cua(truong).filter(d => d.khoi === a).length)[0]; mon = ""; mo = -1; tim = ""; moTruong = false; nhoChon(); ve(); const n = goc.querySelector(`[data-dtn-truong="${truong}"]`); (n.offsetParent ? n : goc.querySelector("[data-dtn-doi]")).focus({ preventScroll: true }); lenDau(); });
    ganChinh();
  }
  function ganChinh() {
    goc.querySelectorAll("[data-dtn-khoi]").forEach(b => b.onclick = () => { khoi = b.dataset.dtnKhoi; tuChon = true; mon = ""; nhoChon(); ve(); goc.querySelector(`[data-dtn-khoi="${khoi}"]`).focus({ preventScroll: true }); });
    goc.querySelectorAll("[data-dtn-mon]").forEach(b => b.onclick = () => { mon = b.dataset.dtnMon; ve(); goc.querySelector(`[data-dtn-mon="${mon}"]`).focus({ preventScroll: true }); });
    goc.querySelectorAll("[data-dtn-mo]").forEach(b => b.onclick = () => { mo = +b.dataset.dtnMo; ve(); goc.querySelector(".dtn-to").focus({ preventScroll: true }); lenDau(); });
    goc.querySelectorAll("[data-dtn-boc]").forEach(b => b.onclick = () => thi.theoTruong(TRUONG_DE.find(t => t.ma === truong), khoi, theThuc(truong, khoi).find(m => m.mon === b.dataset.dtnBoc), () => boc(truong, khoi, b.dataset.dtnBoc)));
    { const b = goc.querySelector("[data-dtn-lam]"); if (b) b.onclick = () => { const k = khoa(DE_THI[mo]); lam.has(k) ? lam.delete(k) : lam.add(k); ghiMay("dtn-lam", [...lam]); ve(); goc.querySelector("[data-dtn-lam]").focus({ preventScroll: true }); }; }
    goc.querySelectorAll("[data-dtn-thi]").forEach(b => b.onclick = () => thi.batDau({ ...DE_THI[mo], i: mo }, +b.dataset.dtnThi));
    const x = goc.querySelector("[data-dtn-dong]"); if (x) x.onclick = () => { const cu = mo; mo = -1; ve(); { const g = goc.querySelector(`[data-dtn-mo="${cu}"]`)?.closest("details"); if (g) g.open = true; } goc.querySelector(`[data-dtn-mo="${cu}"]`)?.focus({ preventScroll: true }); goc.querySelector(`[data-dtn-mo="${cu}"]`)?.scrollIntoView({ block: "center" }); };
  }
  // Cho phần thi thử mượn kho đề: mã đề ổn định theo trường, năm, môn, tên
  const kho = { giay, ma: maDe, mon: d => MON_DE[d.mon], theoMa, tatCa: () => DE_THI.filter(d => d.mon !== "pv"), nhan: d => `${d.ten} · ${TRUONG_DE.find(t => t.ma === d.truong).ten}${d.nam ? " " + d.nam : ""} · ${MON_DE[d.mon]}`,
    tenTruong: ma => TRUONG_DE.find(t => t.ma === ma)?.ten || "", daLam: d => { maDe(d).split(GHEP).forEach(x => lam.add(x)); ghiMay("dtn-lam", [...lam]); if (!tim) ve(); } };
  return { ve, kho };
}
