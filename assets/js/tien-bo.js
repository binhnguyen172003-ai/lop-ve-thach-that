// TIẾN BỘ CỦA HỌC VIÊN: bài buổi đầu cạnh bài gần đây của cùng một em. Nằm chung bảng baive (kieu: "tienbo", anhDau = bài đầu, anh = bài gần đây).
// Chỉ quản lý thêm, xoá. Chưa có bài nào thì khách không thấy mục này.
const MON = ["Cơ bản", "Tĩnh vật", "Tượng", "Hình hoạ người", "Màu", "Mỹ thuật 2"], AN = "Học viên của lớp";
const anhDung = a => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(a || "");
export function taoTienBo(goc, c) {   // c: { esc, moHop, toast, nenAnh, ai() → { mail, laQL }, ghi(d), xoa(id) }
  const { esc, moHop, toast } = c, than = goc.querySelector("#tb-body"); let ds = [];
  function ve(moi) {
    ds = moi.filter(b => anhDung(b.anh) && anhDung(b.anhDau)).sort((a, b) => (b.luc || 0) - (a.luc || 0)); const { laQL } = c.ai(); goc.hidden = !ds.length && !laQL; if (goc.hidden) { than.innerHTML = ""; return; }
    than.innerHTML = `${laQL ? `<p class="tbo-ql"><button type="button" class="btn small primary" data-tbo-them>+ Thêm bài tiến bộ</button>${ds.length ? "" : '<span class="muted">Chưa có bài nào nên khách chưa thấy mục này.</span>'}</p>` : ""}
      ${ds.length ? `<div class="tbo-ds" tabindex="0" role="region" aria-label="Bài buổi đầu và bài gần đây">${ds.map((b, i) => `<article class="tbo"><button type="button" class="tbo-anh" data-tbo-xem="${i}" aria-label="Xem lớn bài của ${esc(b.hocVien)}">${[[b.anhDau, b.lucDau || "Bài đầu"], [b.anh, b.lucNay || "Gần đây"]].map(([a, t]) => `<span><img src="${a}" alt="${esc(b.loai)}, ${esc(t)}" loading="lazy" decoding="async"><b>${esc(t)}</b></span>`).join("")}</button>
        <p><b>${esc(b.hocVien)}</b><small>${esc([b.loai, b.ghiChu].filter(Boolean).join(" · "))}</small></p>${laQL ? `<button type="button" class="linkish" data-tbo-xoa="${esc(b.id)}">Xoá</button>` : ""}</article>`).join("")}</div>` : ""}`;
    than.querySelectorAll("[data-tbo-xem]").forEach(n => n.onclick = () => { const b = ds[+n.dataset.tboXem]; moHop(`<h3>${esc(b.hocVien)} · ${esc(b.loai)}</h3><div class="tbo-lon"><figure><img src="${b.anhDau}" alt="Bài đầu"><figcaption>${esc(b.lucDau || "Bài đầu")}</figcaption></figure><figure><img src="${b.anh}" alt="Bài gần đây"><figcaption>${esc(b.lucNay || "Gần đây")}</figcaption></figure></div>${b.ghiChu ? `<p>${esc(b.ghiChu)}</p>` : ""}`, "Tiến bộ của học viên"); });
    const t = than.querySelector("[data-tbo-them]"); if (t) t.onclick = them;
    than.querySelectorAll("[data-tbo-xoa]").forEach(n => n.onclick = async () => { if (!n.dataset.chac) { n.dataset.chac = 1; n.textContent = "Bấm lần nữa để xoá"; return; } n.disabled = true; try { await c.xoa(n.dataset.tboXoa); toast("Đã xoá ✓"); } catch (e) { n.disabled = false; toast("Chưa xoá được. Kiểm tra mạng rồi bấm lại.", "err"); } });
  }
  function them() {
    const o = (k, t) => `<label class="tbo-chon"><span data-o="${k}"><b>+ ${t}</b></span><input type="file" accept="image/*" data-f="${k}" hidden></label>`, anh = {};
    const h = moHop(`<h3>Thêm bài tiến bộ</h3><form class="tt-form"><p class="muted">Hai bài của cùng một em, cùng môn. Chụp thẳng, đủ sáng.</p><div class="tbo-hai">${o("anhDau", "Bài đầu")}${o("anh", "Bài gần đây")}</div>
      <div class="tbo-hai"><label>Bài đầu lúc nào<input name="lucDau" required maxlength="30" value="Buổi 1"></label><label>Bài gần đây<input name="lucNay" required maxlength="30" placeholder="VD: Sau 3 tháng"></label></div>
      <label>Môn<select name="loai">${MON.map(m => `<option>${m}</option>`).join("")}</select></label><label>Tên học viên<input name="ten" maxlength="80" placeholder="Để trống thì ghi “${AN}”"></label><label>Ghi chú (không bắt buộc)<input name="ghiChu" maxlength="120" placeholder="VD: Trước khi vào lớp chưa học vẽ"></label>
      <label class="tbo-dy"><input type="checkbox" name="dongY" required><span>Em đã đồng ý cho đăng. Em dưới 18 tuổi thì phụ huynh cũng đã đồng ý.</span></label><p class="tt-loi" role="alert"></p><div class="tt-nut"><button class="btn primary">Đăng lên trang chủ</button></div></form>`, "Thêm bài tiến bộ"), f = h.el.querySelector("form"), bao = x => { f.querySelector(".tt-loi").textContent = x; };
    f.querySelectorAll("[data-f]").forEach(i => i.onchange = async () => { const k = i.dataset.f, x = f.querySelector(`[data-o="${k}"]`); if (!i.files[0]) return; x.innerHTML = "<b>Đang thu nhỏ…</b>"; bao(""); try { anh[k] = await c.nenAnh(i.files[0], 1100, 430000); x.innerHTML = `<img src="${anh[k]}" alt="">`; } catch (e) { delete anh[k]; x.innerHTML = "<b>+ Chọn ảnh khác</b>"; bao(e.message || "Không mở được ảnh này."); } });
    h.chanDong = () => Object.keys(anh).length ? "Bài chưa đăng." : "";
    f.onsubmit = async e => { e.preventDefault(); if (!anh.anhDau || !anh.anh) return bao("Chọn đủ hai ảnh."); const v = k => f.elements[k].value.trim(), b = f.querySelector(".btn.primary"); b.disabled = true; b.textContent = "Đang đăng…";
      try { await c.ghi({ kieu: "tienbo", anh: anh.anh, anhDau: anh.anhDau, lucDau: v("lucDau"), lucNay: v("lucNay"), loai: v("loai"), hocVien: v("ten") || AN, ghiChu: v("ghiChu"), dongY: true, hang: 0, nguoi: c.ai().mail, luc: Date.now() }); h.chanDong = null; h.dong(true); toast("Đã đăng lên trang chủ ✓"); } catch (x) { b.disabled = false; b.textContent = "Đăng lại"; bao("Chưa đăng được. Kiểm tra mạng rồi bấm lại."); } };
  }
  return { ve };
}
