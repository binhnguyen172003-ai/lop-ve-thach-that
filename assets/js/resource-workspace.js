// Khóa nâng cao và eBook dùng bố cục thẻ bài của Giáo trình.
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function safeResourceLink(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch { return ""; }
}

export function youtubeId(value) {
  try {
    const url = new URL(value), host = url.hostname.toLowerCase();
    const id = host === "youtu.be" ? url.pathname.slice(1).split("/")[0]
      : ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(host)
        ? url.pathname === "/watch" ? url.searchParams.get("v") : /^\/(shorts|embed)\//.test(url.pathname) ? url.pathname.split("/")[2] : ""
        : "";
    return /^[\w-]{11}$/.test(id || "") ? id : "";
  } catch { return ""; }
}

export function resourceImage(row) {
  const manual = safeResourceLink(row.anh);
  if (manual) return manual;
  const uploaded = courseCoverImage(row.anh);
  if (uploaded) return uploaded;
  const id = youtubeId(row.link);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : "";
}

export function courseCoverImage(value) {
  const link = safeResourceLink(value);
  if (link && link.length <= 2000) return link;
  return typeof value === "string" && value.length <= 500000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value) ? value : "";
}

export function courseIntro(meta) {
  const description = String(meta?.moTa || "").trim();
  if (typeof meta?.dieuKienMoKhoa === "string") return { description, condition: meta.dieuKienMoKhoa.trim() };
  // Tách câu điều kiện từng được ghi cuối mô tả, giữ nguyên dữ liệu cho tới khi quản lý lưu.
  const legacy = description.match(/[,;\n]\s*(Cần[^,\n.!?]{1,80}mở kh[oó][aá])\.?\s*$/iu);
  return legacy ? { description: description.slice(0, legacy.index).trim(), condition: legacy[1].trim() } : { description, condition: "" };
}

export const PORTRAIT_VIDEOS = ["vZdFuUTUeJw", "kcsVYarOj3Q", "0ugijncV044", "F0gvbmmmBks", "wAzToQzLvsI", "zawPgE4fVyw", "1n_FuJRkL5E", "E1liPpUFsNE", "dtsrRKw5mVI", "MyBXfdEDKXw", "bzmE8cv2mGY", "jvsmtqpkUtA", "mn4sFkA0Z40", "g4bWjq8EGlk", "VJYjfK-1_uA", "E7_4OQaNIUI", "rmx5PwAQvMw"];
// Tên tiếng Việt dựa trên tiêu đề gốc của từng video VORNIKOW.
const TITLES_VI = ["Kỹ thuật nét, sắc độ, khối và quy luật sáng tối", "Xử lý đường biên", "Vẽ hộp sọ · Giai đoạn 1–2", "Vẽ hộp sọ · Giai đoạn 3–4", "Cấu trúc cơ mặt", "Mắt và mũi · Lý thuyết", "Mắt và mũi · Thực hành", "Vẽ mắt · Xử lý chi tiết", "Vẽ mũi · Xử lý đường biên", "Vẽ môi", "Chân dung người đàn ông đầu trọc · Hình khối khuôn mặt", "Chân dung người đàn ông đầu trọc · Toàn bộ quá trình vẽ", "Chân dung với đầu hơi nghiêng", "Chân dung nam", "Chân dung người đàn ông đầu trọc", "Chân dung Alain Delon", "Ký hoạ trong 1 giờ"];
export const ADVANCED_SEEDS = PORTRAIT_VIDEOS.map((video, i) => ({
  id: `nc-chan-dung-${String(i + 1).padStart(2, "0")}`, phan: "nang-cao", khoa: "Chân dung nâng cao",
  ten: TITLES_VI[i], loai: "video", thutu: i + 1,
  moTa: "Video tham khảo từ kênh YouTube của họa sĩ Vornikow.",
  noidung: "Các video thuộc kênh YouTube của họa sĩ Vornikow. Lớp giới thiệu miễn phí để học viên đã có nền tảng hình hoạ xem thêm.",
  link: `https://youtu.be/${video}`, ghichu: "Xem video, ghi lại điều em học được và trao đổi với giáo viên khi cần."
}));

export function resourceRows(rows, seeds, phan) {
  const merged = new Map(seeds.map(row => [row.id, row]));
  rows.filter(row => row.phan === phan).forEach(row => merged.set(row.id, { ...merged.get(row.id), ...row }));
  return [...merged.values()].sort((a, b) => (Number(a.thutu) || 0) - (Number(b.thutu) || 0) || String(a.ten).localeCompare(String(b.ten), "vi"));
}

export function resourceLessons(rows, category) {
  return rows.filter(row => !row.an && row.loai !== "khoa" && row.khoa === category);
}

export function viewerSearchText(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim().replace(/\s+/g, " ");
}

export function createResourceWorkspace(root, { phan, seeds = [], ebook = false, publicMode = false, dau, save, mark, markdown, notify, markSeen, prepareImage, renameCategory, removeCategory, restoreCategory, requestUnlock, openConversation }) {
  let state = { rows: [], marks: {}, canManage: false }, category = "", opened = "", editing = null, addingCourse = false, accessEditing = false, editingCourse = false, courseDraft = null, coverBusy = false, coverTicket = 0, courseSaving = false;
  let lessonImage = "", lessonImageBusy = false, lessonImageTicket = 0;
  let accessDraft = null, viewerQuery = "", viewerScroll = 0, accessSaving = false, accessError = "";
  let categoryChosen = false, bookBusy = false, bookError = "";
  let unlockRequests = new Map();
  const q = selector => root.querySelector(selector);
  const qa = selector => [...root.querySelectorAll(selector)];
  const label = publicMode ? "chủ đề" : ebook ? "sách" : "khóa";
  const itemLabel = publicMode ? "chủ đề" : ebook ? "eBook" : "khóa học";
  // Ảnh từ dịch vụ ngoài có thể bị lỗi/mất mạng: giữ khung thẻ và thao tác mở bài.
  const imageFallback = img => {
    const frame = img.parentElement;
    if (frame?.matches(".gt-anh, .rw-category-media")) {
      frame.classList.add("rw-image-unavailable");
      frame.title = "Ảnh chưa tải được";
    }
  };
  root.addEventListener("error", event => {
    if (event.target?.matches?.("img[data-resource-image]")) imageFallback(event.target);
  }, true);
  let lastMarkup = "";
  const paint = html => {
    if (html === lastMarkup && root.firstChild) return;
    lastMarkup = html;
    const images = new Map(qa("img[data-resource-image]").map(img => [img.dataset.resourceImage, img]));
    // Chuẩn bị DOM trong template, thay ảnh đã có bằng vị trí giữ chỗ trước khi gắn vào trang.
    const template = document.createElement("template"), reuse = [];
    template.innerHTML = html;
    template.content.querySelectorAll("img[data-resource-image]").forEach(img => {
      const previous = images.get(img.dataset.resourceImage);
      if (!previous || previous.getAttribute("src") !== img.getAttribute("src")) return;
      // Chỉ đổi thuộc tính khác giá trị; xoá rồi đặt lại loading có thể làm ảnh lỗi tải lại.
      [...previous.attributes].filter(attr => !img.hasAttribute(attr.name)).forEach(attr => previous.removeAttribute(attr.name));
      [...img.attributes].filter(attr => previous.getAttribute(attr.name) !== attr.value).forEach(attr => previous.setAttribute(attr.name, attr.value));
      const placeholder = template.content.ownerDocument.createElement("span");
      img.replaceWith(placeholder); reuse.push([placeholder, previous]);
    });
    root.replaceChildren(template.content);
    reuse.forEach(([placeholder, previous]) => placeholder.replaceWith(previous));
    qa("img[data-resource-image]").forEach(img => { if (img.complete && !img.naturalWidth) imageFallback(img); });
  };
  const unit = publicMode ? "nội dung" : ebook ? "chương / tài liệu" : "bài học";
  const activeRows = () => resourceRows(state.rows, seeds, phan);
  const categories = rows => { const ds = [...new Set(rows.filter(row => !row.an).map(row => row.khoa || (ebook ? "eBook" : "Khóa nâng cao")))]; return dau ? [...ds.filter(t => dau.test(t)), ...ds.filter(t => !dau.test(t))] : ds; };
  const accessRow = (rows, name) => rows.find(row => row.loai === "khoa" && row.khoa === name);
  const canView = (rows, name) => {
    const meta = accessRow(rows, name);
    return publicMode || !!state.staff || !meta || meta.access !== "selected" || (meta.viewers || []).includes(state.mail);
  };
  const categoryNav = (rows, groups) => `<div class="gt-mon rw-category-grid" role="navigation" aria-label="Chọn ${label}">${groups.map(name => {
    const cover = courseCoverImage(accessRow(rows, name)?.anhBia), locked = !canView(rows, name);
    return `<button class="gt-mon-nut rw-category-card" type="button" data-category="${esc(name)}" aria-pressed="${name === category}">
      <span class="rw-category-media">${cover ? `<img class="rw-category-cover" data-resource-image="category:${esc(name)}" src="${esc(cover)}" alt="" loading="${name === category ? "eager" : "lazy"}" decoding="async">` : `<span class="rw-category-placeholder" aria-hidden="true">${ebook ? "📖" : "🎨"}</span>`}</span>
      <b>${esc(name)}</b><small>${resourceLessons(rows, name).length} ${unit}</small>
      ${!state.staff ? `<span class="rw-category-state${locked ? " is-locked" : ""}">${locked ? "🔒 Chưa mở khóa" : "✓ Được xem"}</span>` : ""}</button>`;
  }).join("")}</div>`;
  const accessForm = rows => {
    const meta = accessRow(rows, category), draft = accessDraft || meta || {};
    return `<form class="rw-editor teacher" data-access-form><h3>Quyền xem · ${esc(category)}</h3>
      <label>Ai được xem<select name="access"${accessSaving ? " disabled" : ""}><option value="all">Tất cả học viên đã duyệt</option><option value="selected"${draft.access === "selected" ? " selected" : ""}>Chỉ người được chọn</option></select></label>
      <p class="muted">Quản lý và giáo viên luôn được xem. Chọn học viên bên dưới.</p>
      <label>Tìm học viên<input type="search" data-viewer-search value="${esc(viewerQuery)}" placeholder="Nhập tên hoặc Gmail…" autocomplete="off"></label>
      <p class="muted rw-viewer-count" data-viewer-count role="status" aria-live="polite"></p>
      <div class="rw-viewers" role="group" aria-label="Danh sách học viên" tabindex="0">
      ${(state.viewers || []).map(person => `<label class="rw-viewer" data-viewer-row data-viewer-search-text="${esc(viewerSearchText((person.ten || "") + " " + person.id))}"><input type="checkbox" name="viewer" value="${esc(person.id)}"${(draft.viewers || []).includes(person.id) ? " checked" : ""}${accessSaving ? " disabled" : ""}><span><b>${esc(person.ten || person.id)}</b><small>${esc(person.id)}</small></span></label>`).join("")}
      <p class="muted rw-viewer-empty" data-viewer-empty hidden>Không tìm thấy học viên.</p></div>
      <p class="status" data-access-status role="status">${accessSaving ? "Đang lưu quyền xem…" : esc(accessError)}</p><div class="hop-nut"><button type="button" class="btn" data-access-cancel${accessSaving ? " disabled" : ""}>Huỷ</button><button type="submit" class="btn primary"${accessSaving ? " disabled" : ""}>${accessSaving ? "Đang lưu…" : "Lưu quyền xem"}</button></div></form>`;
  };
  const detail = (row, rows) => {
    const current = rows.findIndex(item => item.id === row.id), previous = rows[current - 1], next = rows[current + 1];
    const image = resourceImage(row), link = safeResourceLink(row.link), done = !!state.marks?.[row.id];
    return `<article class="lesson gt-bai rw-detail"><button class="gtb-ve" type="button" data-back>‹ Tất cả ${unit}</button>
      <header class="gtb-dau"><p class="eyebrow">${esc(row.khoa || label)}</p><h2>${esc(row.ten)}</h2>${!state.staff ? `<span class="gt-chip ${done ? "xong" : "chua"}">${done ? ebook ? "✓ Đã đọc" : "✓ Hoàn thành" : ebook ? "Chưa đọc" : "Chưa học"}</span>` : ""}</header>
      ${image ? `<section class="gtb-phan"><h3>${ebook ? "Ảnh bìa" : "Hình ảnh bài học"}</h3><img class="gtb-anh" data-resource-image="detail:${esc(row.id)}" src="${esc(image)}" alt="${esc(row.ten)}" loading="eager" fetchpriority="high" decoding="async"></section>` : ""}
      ${row.noidung ? `<section class="gtb-phan"><h3>${publicMode ? "Nội dung chia sẻ" : ebook ? "Nội dung sách" : "Kiến thức cần nắm"}</h3><div class="bai-md">${markdown(row.noidung)}</div></section>` : ""}
      ${link ? `<section class="gtb-phan"><h3>${ebook ? "Đọc tài liệu" : row.loai === "video" ? "Xem video" : "Tài liệu kèm theo"}</h3><a class="btn primary" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${ebook ? "Mở tài liệu ↗" : row.loai === "video" ? "Xem trên YouTube ↗" : "Mở tài liệu ↗"}</a></section>` : `<p class="muted">${ebook ? "Tài liệu đang được cập nhật." : "Chưa có link tài liệu."}</p>`}
      ${row.ghichu ? `<section class="gtb-phan"><h3>Lời dặn của anh chị</h3><p>${esc(row.ghichu)}</p></section>` : ""}
      ${!state.staff ? `<button class="btn primary" type="button" data-mark>${done ? ebook ? "✓ Đã đọc · bấm để bỏ" : "✓ Đã hoàn thành · bấm để bỏ" : ebook ? "Đánh dấu đã đọc" : "Đánh dấu đã hoàn thành"}</button>` : ""}
      <div class="gtb-chuyen" role="navigation" aria-label="Chuyển nội dung">${previous ? `<button type="button" data-open="${esc(previous.id)}"><small>‹ Trước</small><b>${esc(previous.ten)}</b></button>` : "<span></span>"}${next ? `<button type="button" data-open="${esc(next.id)}"><small>Tiếp ›</small><b>${esc(next.ten)}</b></button>` : "<span></span>"}</div>
      ${state.canManage ? `<div class="gtb-ql"><b>Quản lý nội dung</b><button class="btn small" type="button" data-edit="${esc(row.id)}">Sửa nội dung</button><button class="btn small" type="button" data-hide="${esc(row.id)}">Ẩn mục này</button></div>` : ""}</article>`;
  };
  const courseForm = () => {
    const draft = courseDraft || {}, cover = courseCoverImage(draft.anhBia), title = `${editingCourse ? "Sửa" : "Thêm"} ${itemLabel}`;
    return `<form class="rw-editor teacher" data-course-form><h3>${title}</h3>
      <label>Tên ${itemLabel}<input name="khoa" required maxlength="120" value="${esc(draft.khoa || "")}"${editingCourse && !ebook ? " readonly" : ""} placeholder="${ebook ? "VD: Sách giải phẫu học" : "VD: Hình họa người nâng cao"}"></label>
      <label>Ảnh bìa ${itemLabel}<input type="file" data-course-cover accept="image/jpeg,image/png,image/webp"${coverBusy ? " disabled" : ""}></label>
      <div class="rw-cover-preview"${cover ? "" : " hidden"}><img ${cover ? `src="${esc(cover)}"` : ""} alt="Ảnh bìa đang chọn"><button class="btn small" type="button" data-cover-remove>Bỏ ảnh bìa</button></div>
      <label>Hoặc dùng link ảnh bìa<input name="coverUrl" type="url" maxlength="2000" value="${esc(safeResourceLink(draft.anhBia))}" placeholder="https://…"></label>
      <label>Mô tả ${itemLabel}<textarea name="moTa" maxlength="2000" rows="6" placeholder="${ebook ? "Sách này có nội dung gì, dành cho ai và giúp học viên học được gì?" : "Khóa này học gì, phù hợp với ai và học xong sẽ làm được gì?"}">${esc(draft.moTa || "")}</textarea></label>
      <label${publicMode ? " hidden" : ""}>Điều kiện mở khóa<input name="dieuKienMoKhoa" maxlength="80" value="${esc(draft.dieuKienMoKhoa || "")}" placeholder="VD: Cần 15 đô để mở khóa"><small class="muted">Viết ngắn khoảng 5–6 từ. Để trống nếu không có điều kiện.</small></label>
      <p class="status" role="status" data-course-status>${coverBusy ? "Đang chuẩn bị ảnh bìa…" : courseSaving ? `Đang lưu ${itemLabel}…` : ""}</p>
      <div class="hop-nut"><button class="btn" type="button" data-course-cancel${courseSaving ? " disabled" : ""}>Huỷ</button><button class="btn primary" type="submit"${coverBusy || courseSaving ? " disabled" : ""}>${editingCourse ? "Lưu" : "Tạo"} ${itemLabel}</button></div></form>`;
  };
  const courseSummary = all => {
    if (!category) return "";
    const meta = accessRow(all, category), cover = courseCoverImage(meta?.anhBia), intro = courseIntro(meta);
    return `<section class="rw-course-summary" aria-label="Giới thiệu ${itemLabel}">
      ${cover ? `<img class="rw-course-cover" data-resource-image="cover:${esc(category)}" src="${esc(cover)}" alt="Ảnh bìa ${esc(category)}" loading="eager" fetchpriority="high" decoding="async">` : ""}
      <div class="rw-course-copy"><p class="eyebrow">Giới thiệu ${itemLabel}</p><h2>${esc(category)}</h2>
      <p class="rw-course-description">${esc(intro.description || `Mô tả ${itemLabel} đang được cập nhật.`)}</p>
      ${intro.condition ? `<dl class="rw-course-unlock"><dt>Điều kiện mở khóa</dt><dd>${esc(intro.condition)}</dd></dl>` : ""}</div></section>`;
  };
  const form = row => `<form class="rw-editor teacher" data-resource-form><h3>${row ? "Sửa" : "Thêm"} ${publicMode ? "nội dung" : ebook ? "chương hoặc tài liệu" : "bài học"}</h3>
    <div class="fgrid"><label>Tên ${label}<input name="khoa" required maxlength="120" value="${esc(row?.khoa || category)}" placeholder="${ebook ? "VD: Hình hoạ cơ bản" : "VD: Chân dung nâng cao"}"></label>
    <label>Tên ${publicMode ? "nội dung" : ebook ? "chương / tài liệu" : "bài học"}<input name="ten" required maxlength="180" value="${esc(row?.ten || "")}"></label></div>
    <div class="fgrid"><label>Loại nội dung<select name="loai">${(ebook ? [["sach", "Sách / chương"], ["tai-lieu", "Tài liệu"]] : (publicMode ? [["video", "Phim / video"], ["bai-hoc", "Kiến thức / đời sống"], ["tai-lieu", "Tài liệu miễn phí"]] : [["video", "Video"], ["bai-hoc", "Bài học"], ["tai-lieu", "Tài liệu"]])).map(([key, text]) => `<option value="${key}"${row?.loai === key ? " selected" : ""}>${text}</option>`).join("")}</select></label>
    <label>Thứ tự hiển thị<input name="thutu" type="number" min="0" max="9999" step="1" value="${Number(row?.thutu) || activeRows().length + 1}"></label></div>
    <label>Mô tả ngắn<input name="moTa" maxlength="200" value="${esc(row?.moTa || "")}"></label>
    <label>Kiến thức / nội dung<textarea name="noidung" rows="8" maxlength="20000" placeholder="Viết nội dung; có thể dùng ## tiêu đề, - danh sách…">${esc(row?.noidung || "")}</textarea></label>
    <label>Link ${ebook ? "đọc sách / PDF" : "video hoặc tài liệu"} (https://…)<input name="link" type="url" maxlength="2000" value="${esc(row?.link || "")}"></label>
    <label>Tải ${ebook ? "ảnh bìa" : "ảnh bài"} từ máy<input type="file" data-lesson-image accept="image/jpeg,image/png,image/webp"></label>
    <div class="rw-cover-preview" data-lesson-preview${courseCoverImage(lessonImage) ? "" : " hidden"}><img ${courseCoverImage(lessonImage) ? `src="${esc(lessonImage)}"` : ""} alt="Ảnh đang chọn"><button class="btn small" type="button" data-lesson-remove>Bỏ ảnh</button></div>
    <label>Hoặc dùng link ${ebook ? "ảnh bìa" : "ảnh bài"} (để trống sẽ dùng ảnh YouTube)<input name="anh" type="url" maxlength="2000" value="${esc(safeResourceLink(lessonImage))}"></label>
    <label>Lời dặn của anh chị<textarea name="ghichu" rows="3" maxlength="2000">${esc(row?.ghichu || "")}</textarea></label>
    <p class="status" role="status" data-status></p><div class="hop-nut"><button class="btn" type="button" data-cancel>Huỷ</button><button class="btn primary" type="submit">Lưu nội dung</button></div></form>`;
  function render() {
    if (!root) return;
    if (accessEditing && q(".rw-viewers")) viewerScroll = q(".rw-viewers").scrollTop;
    const all = activeRows();
    // Góc chia sẻ: chủ đề chưa có bài thì chỉ quản lý thấy
    const groups = categories(all).filter(name => !publicMode || state.canManage || resourceLessons(all, name).length);
    if (publicMode && !groups.length) { paint('<div class="lock rw-trong"><h3>Chưa có bài nào</h3><p class="muted">Anh chị đang soạn. Khi có bài mới, mục này sẽ hiện trong menu.</p></div>'); return; }
    if (!groups.includes(category)) { categoryChosen = false; category = groups.find(name => canView(all, name)) || groups[0] || ""; }
    if (!categoryChosen && !canView(all, category)) category = groups.find(name => canView(all, name)) || category;
    if (!canView(all, category)) {
      const meta = accessRow(all, category), condition = courseIntro(meta).condition;
      const request = unlockRequests.get(category) || {};
      paint(`<div class="gt-wrap"><aside class="gt-side">${categoryNav(all, groups)}</aside><div class="gt-main">
        <section class="lock rw-category-lock"><h3>${ebook ? "eBook" : "Khóa học"} chưa được cấp quyền</h3>
          <p class="muted">Liên hệ quản lý để được mở khóa ${esc(category)}.</p>
          ${condition ? `<dl class="rw-course-unlock"><dt>Điều kiện mở khóa</dt><dd>${esc(condition)}</dd></dl>` : ""}
          ${requestUnlock && state.mail ? `<div class="rw-unlock-actions"><button class="btn primary" type="button" data-request-unlock${request.busy ? " disabled" : ""}>${request.busy ? "Đang gửi…" : request.sent ? "Mở tin nhắn trao đổi" : "Gửi yêu cầu mở khóa"}</button>
            <p class="muted" role="status" aria-live="polite" data-unlock-status>${esc(request.error || (request.sent ? "Đã gửi yêu cầu. Chờ quản lý cấp quyền." : "Yêu cầu sẽ gửi vào tin nhắn trao đổi với lớp."))}</p></div>` : ""}
        </section></div></div>`);
      qa("[data-category]").forEach(button => button.onclick = () => { category = button.dataset.category; categoryChosen = true; opened = ""; editing = null; addingCourse = false; accessEditing = false; editingCourse = false; courseDraft = null; coverBusy = false; coverTicket++; bookError = ""; render(); });
      if (q("[data-request-unlock]")) q("[data-request-unlock]").onclick = async () => {
        const name = category, account = state.mail, previous = unlockRequests.get(name);
        if (!account || state.staff || previous?.busy) return;
        if (previous?.sent) { openConversation?.(); return; }
        unlockRequests.set(name, { busy: true }); render();
        try {
          await requestUnlock(name);
          if (state.mail !== account) return;
          unlockRequests.set(name, { sent: true }); render();
        } catch (error) {
          if (state.mail !== account) return;
          unlockRequests.set(name, { error: error?.code === "permission-denied" ? "Chưa gửi được yêu cầu. Liên hệ quản lý để kiểm tra quyền tin nhắn." : "Chưa gửi được yêu cầu. Kiểm tra mạng rồi thử lại." }); render(); return;
        }
        notify("Đã gửi yêu cầu mở khóa vào tin nhắn trao đổi.");
        openConversation?.();
      };
      return;
    }
    const rows = resourceLessons(all, category), hidden = all.filter(row => row.an && !row.bookDeleted && row.loai !== "khoa");
    const deletedBooks = [...new Set(all.filter(row => row.phan === "ebook" && row.bookDeleted).map(row => row.khoa))];
    const selected = rows.find(row => row.id === opened);
    if (!selected) opened = "";
    const completed = rows.filter(row => state.marks?.[row.id]).length;
    const studying = rows.filter(row => !state.marks?.[row.id] && state.seen?.[row.id]).length;
    const nextLesson = rows.find(row => !state.marks?.[row.id]);
    const percent = rows.length ? Math.round(completed / rows.length * 100) : 0;
    paint(`<div class="gt-wrap ${selected ? "dang-doc" : ""}"><aside class="gt-side">${categoryNav(all, groups)}
      <section class="gt-td rw-progress"><p class="eyebrow">${esc(category || label)}</p><div class="gt-td-so"><b class="num">${state.staff ? rows.length : `${completed}/${rows.length}`}</b><span>${state.staff ? unit : ebook ? "mục đã đọc" : "bài đã hoàn thành"}</span>${!state.staff ? `<b class="num gt-pt">${percent}%</b>` : ""}</div>
      ${state.staff ? "" : `<div class="gt-bar" role="progressbar" aria-label="Tiến độ" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><i style="width:${percent}%"></i></div>
      <ul class="gt-td-ds"><li>${ebook ? "Đã đọc" : "Hoàn thành"} <b>${completed}</b></li><li>${ebook ? "Đang đọc" : "Đang học"} <b>${studying}</b></li><li>${ebook ? "Chưa đọc" : "Chưa học"} <b>${rows.length - completed - studying}</b></li></ul>
      ${nextLesson ? `<button class="btn primary rw-next" type="button" data-open="${esc(nextLesson.id)}" aria-label="${ebook ? "Tiếp tục đọc" : "Tiếp tục học"}: ${esc(nextLesson.ten)}">${ebook ? "Tiếp tục đọc" : "Tiếp tục học"} →</button>` : `<p class="muted">${ebook ? "Đã đọc hết các mục." : "Đã hoàn thành khóa học."}</p>`}`}</section></aside>
      <div class="gt-main">${state.canManage ? `<div class="rw-actions">${publicMode ? "" : `<button class="btn" type="button" data-access>Quyền xem ${ebook ? "eBook" : "khóa"}</button>`}<button class="btn" type="button" data-edit-course>Sửa ${itemLabel}</button><button class="btn" type="button" data-add-course>+ Thêm ${itemLabel}</button><button class="btn primary" type="button" data-add>+ Thêm ${publicMode ? "nội dung" : ebook ? "chương / tài liệu" : "bài học"}</button>${ebook && category ? `<button class="btn rw-delete-book" type="button" data-delete-book${bookBusy ? " disabled" : ""}>Xóa eBook</button>` : ""}</div>` : ""}
      ${!selected && !accessEditing && !addingCourse && !editingCourse && editing === null ? courseSummary(all) : ""}
      ${accessEditing && state.canManage ? accessForm(all) : (addingCourse || editingCourse) && state.canManage ? courseForm() : editing !== null && state.canManage ? form(all.find(row => row.id === editing)) : selected ? detail(selected, rows) : rows.length ? `<div class="gt-ds"><div class="gt-luoi">${rows.map((row, i) => { const image = resourceImage(row), done = !!state.marks?.[row.id]; return `<button class="gt-the tt-${state.staff ? "gv" : done ? "xong" : "chua"}" type="button" data-open="${esc(row.id)}"><span class="gt-anh">${image ? `<img data-resource-image="lesson:${esc(row.id)}" src="${esc(image)}" alt="" loading="${i < 4 ? "eager" : "lazy"}" fetchpriority="${i === 0 ? "high" : "auto"}" decoding="async">` : `<span class="gt-ph" aria-hidden="true">${ebook ? "📖" : "🖼️"}</span>`}</span><span class="gt-noi"><small class="gt-so">${publicMode ? "Mục" : ebook ? "Mục" : "Bài"} ${String(i + 1).padStart(2, "0")}</small><b class="gt-ten">${esc(row.ten)}</b><span class="gt-mota">${esc(row.moTa || String(row.noidung || "").slice(0, 160) || "Nội dung đang được cập nhật.")}</span><span class="gt-tt">${!state.staff ? `<span class="gt-chip ${done ? "xong" : "chua"}">${done ? ebook ? "✓ Đã đọc" : "✓ Hoàn thành" : ebook ? "Chưa đọc" : "Chưa học"}</span>` : ""}</span></span></button>`; }).join("")}</div></div>` : `<p class="muted gt-trong">${publicMode ? "Chưa có nội dung được đăng trong chủ đề này." : ebook ? "Chưa có eBook được đăng." : "Khóa này chưa có bài."}</p>`}
      ${state.canManage && ebook ? `<p class="status rw-book-status" data-book-status role="status">${bookBusy ? "Đang cập nhật eBook…" : esc(bookError)}</p>${deletedBooks.length ? `<details class="rw-hidden rw-deleted-books"><summary>eBook đã xóa (${deletedBooks.length})</summary>${deletedBooks.map(name => `<div><span>${esc(name)}</span><button class="btn small" type="button" data-restore-book="${esc(name)}"${bookBusy ? " disabled" : ""}>Khôi phục</button></div>`).join("")}</details>` : ""}` : ""}
      ${state.canManage && hidden.length ? `<details class="rw-hidden"><summary>Nội dung đang ẩn (${hidden.length})</summary>${hidden.map(row => `<div><span>${esc(row.khoa)} · ${esc(row.ten)}</span><button class="btn small" type="button" data-restore="${esc(row.id)}">Hiện lại</button></div>`).join("")}</details>` : ""}</div></div>`);
    qa("[data-category]").forEach(button => button.onclick = () => { category = button.dataset.category; categoryChosen = true; bookError = ""; opened = ""; editing = null; addingCourse = false; accessEditing = false; editingCourse = false; courseDraft = null; coverBusy = false; coverTicket++; render(); });
    const bookAction = async (action, name) => {
      if (!state.canManage || !ebook || bookBusy || courseSaving || accessSaving) return;
      if (action === "delete" && !confirm(`Xóa eBook “${name}” khỏi danh sách? Có thể khôi phục trong mục eBook đã xóa.`)) return;
      const handler = action === "delete" ? removeCategory : restoreCategory;
      if (!handler) { bookError = "Chưa tải được phần quản lý eBook. Tải lại trang rồi thử."; render(); return; }
      const account = state.mail; bookBusy = true; bookError = ""; render();
      try {
        const result = await handler(name); bookBusy = false;
        if (!state.canManage || state.mail !== account) { render(); return; }
        if (result?.rows) state.rows = result.rows;
        if (action === "delete") { category = ""; categoryChosen = false; opened = ""; editing = null; editingCourse = false; accessEditing = false; courseDraft = null; accessDraft = null; coverTicket++; }
        notify(action === "delete" ? "Đã xóa eBook. Có thể khôi phục." : "Đã khôi phục eBook."); render();
      } catch (error) { bookBusy = false; bookError = error.message || "Chưa cập nhật được eBook. Thử lại."; render(); }
    };
    if (q("[data-delete-book]")) q("[data-delete-book]").onclick = () => bookAction("delete", category);
    qa("[data-restore-book]").forEach(button => button.onclick = () => bookAction("restore", button.dataset.restoreBook));
    qa("[data-open]").forEach(button => button.onclick = () => { opened = button.dataset.open; editing = null; markSeen?.(opened); render(); root.scrollIntoView({ block: "start" }); });
    if (q("[data-back]")) q("[data-back]").onclick = () => { opened = ""; render(); };
    if (q("[data-mark]")) q("[data-mark]").onclick = async () => { try { await mark(selected.id); } catch { notify("Chưa lưu được tiến độ. Thử lại.", "err"); } };
    if (q("[data-add]")) q("[data-add]").onclick = () => { editingCourse = false; courseDraft = null; coverTicket++; coverBusy = false; lessonImageTicket++; lessonImage = ""; lessonImageBusy = false; addingCourse = false; opened = ""; editing = ""; render(); };
    qa("[data-edit]").forEach(button => button.onclick = () => { editing = button.dataset.edit; lessonImageTicket++; lessonImage = all.find(row => row.id === editing)?.anh || ""; lessonImageBusy = false; render(); });
    qa("[data-hide]").forEach(button => button.onclick = async () => { if (!confirm("Ẩn nội dung này khỏi học viên?")) return; try { await save(button.dataset.hide, { an: true }); opened = ""; notify("Đã ẩn nội dung."); } catch { notify("Chưa ẩn được. Thử lại.", "err"); } });
    qa("[data-restore]").forEach(button => button.onclick = async () => { try { await save(button.dataset.restore, { an: false }); notify("Đã hiện lại nội dung."); } catch { notify("Chưa hiện lại được. Thử lại.", "err"); } });
    const beginCourse = existing => {
      coverTicket++; coverBusy = false; editingCourse = existing; addingCourse = !existing;
      accessEditing = false; editing = null; opened = "";
      const meta = existing ? accessRow(all, category) : null;
      const intro = courseIntro(meta);
      courseDraft = { khoa: existing ? category : "", moTa: intro.description, dieuKienMoKhoa: intro.condition, anhBia: meta?.anhBia || "" };
      render(); q('[data-course-form] input').focus();
    };
    if (q("[data-add-course]")) q("[data-add-course]").onclick = () => beginCourse(false);
    if (q("[data-edit-course]")) q("[data-edit-course]").onclick = () => beginCourse(true);
    if (q("[data-access]")) q("[data-access]").onclick = () => {
      if (accessSaving) return;
      accessError = "";
      const meta = accessRow(activeRows(), category);
      accessDraft = { access: meta?.access || "all", viewers: [...(meta?.viewers || [])] };
      viewerQuery = ""; viewerScroll = 0; accessEditing = true; opened = ""; editing = null; addingCourse = false; editingCourse = false; courseDraft = null; coverTicket++; coverBusy = false; render(); };
    if (q("[data-access-cancel]")) q("[data-access-cancel]").onclick = () => { if (accessSaving) return; accessEditing = false; accessDraft = null; viewerQuery = ""; render(); };
    const permissionEditor = q("[data-access-form]");
    if (permissionEditor) {
      const search = q("[data-viewer-search]"), list = q(".rw-viewers");
      const filterViewers = () => {
        const query = viewerSearchText(viewerQuery), rows = qa("[data-viewer-row]");
        let visible = 0;
        rows.forEach(row => { row.hidden = !row.dataset.viewerSearchText.includes(query); if (!row.hidden) visible++; });
        q("[data-viewer-count]").textContent = `Hiện ${visible}/${rows.length} học viên · Đã chọn ${accessDraft?.viewers.length || 0}`;
        const empty = q("[data-viewer-empty]"); empty.hidden = visible > 0;
        empty.textContent = rows.length ? "Không tìm thấy học viên." : "Chưa có học viên trong danh sách.";
      };
      const rememberAccess = () => {
        if (!state.canManage || !accessDraft || accessSaving) return;
        const boxes = [...permissionEditor.querySelectorAll('input[name="viewer"]')], known = new Set(boxes.map(box => box.value));
        accessDraft.access = permissionEditor.querySelector('[name="access"]').value;
        accessDraft.viewers = [...accessDraft.viewers.filter(id => !known.has(id)), ...boxes.filter(box => box.checked).map(box => box.value)];
        filterViewers();
      };
      search.oninput = () => { viewerQuery = search.value; viewerScroll = 0; filterViewers(); list.scrollTop = 0; };
      permissionEditor.onchange = rememberAccess;
      filterViewers(); list.scrollTop = viewerScroll;
      permissionEditor.onsubmit = async event => {
        event.preventDefault(); if (!state.canManage || accessSaving || !accessDraft) return;
        rememberAccess();
        const meta = accessRow(activeRows(), category), draft = accessDraft, account = state.mail;
        const data = { phan, khoa: category, ten: category, loai: "khoa", thutu: Number(meta?.thutu) || 0, an: false,
          access: draft.access, viewers: [...new Set(draft.viewers)] };
        accessSaving = true; accessError = ""; render();
        try {
          const result = await save(meta?.id || null, data);
          accessSaving = false;
          if (!state.canManage || state.mail !== account) { render(); return; }
          if (meta) state.rows = state.rows.map(row => row.id === meta.id ? { ...row, ...data } : row);
          else if (!accessRow(activeRows(), data.khoa)) state.rows = [...state.rows, { ...data, id: result?.id || "quyen-moi" }];
          if (accessDraft === draft) { accessEditing = false; accessDraft = null; viewerQuery = ""; }
          notify("Đã lưu quyền xem."); render();
        } catch {
          accessSaving = false;
          if (accessDraft === draft && state.canManage && state.mail === account) accessError = "Chưa lưu được quyền xem. Thử lại.";
          render();
        }
      };
    }
    const courseEditor = q("[data-course-form]");
    if (courseEditor) {
      const draft = courseDraft;
      courseEditor.oninput = () => {
        if (!draft || !state.canManage) return;
        draft.khoa = courseEditor.elements.khoa.value;
        draft.moTa = courseEditor.elements.moTa.value;
        draft.dieuKienMoKhoa = courseEditor.elements.dieuKienMoKhoa.value;
      };
      courseEditor.elements.coverUrl.onchange = () => {
        draft.anhBia = courseEditor.elements.coverUrl.value.trim();
        const preview = q(".rw-cover-preview"), image = courseCoverImage(draft.anhBia), img = preview.querySelector("img");
        preview.hidden = !image; if (image) img.src = image; else img.removeAttribute("src");
      };
      q("[data-course-cancel]").onclick = () => {
        if (courseSaving) return;
        coverTicket++; coverBusy = false; addingCourse = false; editingCourse = false; courseDraft = null; render();
      };
      if (q("[data-cover-remove]")) q("[data-cover-remove]").onclick = () => { coverTicket++; coverBusy = false; draft.anhBia = ""; render(); };
      q("[data-course-cover]").onchange = async event => {
        const file = event.target.files?.[0], status = q("[data-course-status]");
        if (!file || !state.canManage) return;
        if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 10 * 1024 * 1024) { status.textContent = "Chọn ảnh JPG, PNG hoặc WebP dưới 10 MB."; return; }
        if (!prepareImage) { status.textContent = "Chưa tải được phần xử lý ảnh. Dùng link ảnh hoặc tải lại trang."; return; }
        const ticket = ++coverTicket; coverBusy = true; render();
        try {
          const image = await prepareImage(file);
          if (ticket !== coverTicket || courseDraft !== draft || !state.canManage) return;
          if (!courseCoverImage(image)) throw new Error("Ảnh chưa hợp lệ hoặc quá lớn. Chọn ảnh khác.");
          draft.anhBia = image; coverBusy = false; render();
        } catch (error) {
          if (ticket !== coverTicket || courseDraft !== draft) return;
          coverBusy = false; render(); q("[data-course-status]").textContent = error.message || "Không mở được ảnh.";
        }
      };
      courseEditor.onsubmit = async event => {
        event.preventDefault();
        if (!state.canManage || coverBusy || courseSaving || !draft) return;
        const values = Object.fromEntries(new FormData(courseEditor));
        const name = editingCourse && !ebook ? category : values.khoa.trim().normalize("NFC"), status = q("[data-course-status]");
        if (!name) { status.textContent = `Điền tên ${itemLabel}.`; return; }
        if ((!editingCourse || name !== category) && activeRows().some(x => (!editingCourse || x.khoa !== category) && String(x.khoa || "").normalize("NFC").toLocaleLowerCase("vi") === name.toLocaleLowerCase("vi"))) { status.textContent = `Tên ${itemLabel} đã có. Chọn mục đó để thêm nội dung.`; return; }
        const cover = draft.anhBia || "", description = values.moTa.trim(), condition = values.dieuKienMoKhoa.trim();
        if (cover && !courseCoverImage(cover)) { status.textContent = "Ảnh bìa phải là ảnh đã chọn hoặc link https:// hợp lệ."; return; }
        if (description.length > 2000) { status.textContent = "Mô tả tối đa 2.000 ký tự."; return; }
        if (condition.length > 80) { status.textContent = "Điều kiện tối đa 80 ký tự; nên viết khoảng 5–6 từ."; return; }
        const meta = editingCourse ? accessRow(activeRows(), category) : null, account = state.mail;
        courseSaving = true; render();
        const row = { phan, khoa: name, ten: name, anhBia: cover, moTa: description, dieuKienMoKhoa: condition, loai: "khoa", thutu: Number(meta?.thutu) || 0, an: false };
        try {
          const renamed = ebook && editingCourse && name !== category;
          if (renamed && !renameCategory) throw new Error("Chưa tải được phần đổi tên eBook. Tải lại trang rồi thử.");
          const result = renamed ? await renameCategory(category, row) : await save(meta?.id || null, row);
          if (!state.canManage || state.mail !== account) { courseSaving = false; render(); return; }
          if (result?.rows) state.rows = result.rows;
          else if (meta) state.rows = state.rows.map(item => item.id === meta.id ? { ...item, ...row } : item);
          else if (!state.rows.some(x => x.phan === phan && x.loai === "khoa" && x.khoa === name)) state.rows = [...state.rows, { ...row, id: result?.id || "khoa-moi" }];
          courseSaving = false;
          if (courseDraft !== draft) { notify(`Đã lưu ${itemLabel}.`); return; }
          category = name; addingCourse = false; editingCourse = false; courseDraft = null; opened = ""; editing = null;
          render(); notify(`Đã lưu thông tin ${itemLabel}.`);
        } catch {
          courseSaving = false; if (courseDraft !== draft) return; render();
          const errorStatus = q("[data-course-status]"); if (errorStatus) errorStatus.textContent = `Chưa lưu được ${itemLabel}. Kiểm tra mạng hoặc tên đã trùng rồi thử lại.`;
        }
      };
    }
    const editor = q("[data-resource-form]");
    if (editor) {
      const imageInput = q("[data-lesson-image]"), imageLink = editor.elements.anh, imagePreview = q("[data-lesson-preview]");
      const updateImagePreview = () => {
        const image = courseCoverImage(lessonImage), preview = imagePreview.querySelector("img");
        imagePreview.hidden = !image;
        if (image) preview.src = image; else preview.removeAttribute("src");
      };
      imageInput.onchange = async event => {
        const file = event.target.files?.[0], status = q("[data-status]");
        if (!file || !state.canManage) return;
        if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 10 * 1024 * 1024) { status.textContent = "Chọn ảnh JPG, PNG hoặc WebP dưới 10 MB."; return; }
        if (!prepareImage) { status.textContent = "Chưa tải được phần xử lý ảnh. Dùng link ảnh hoặc tải lại trang."; return; }
        const ticket = ++lessonImageTicket;
        lessonImageBusy = true; editor.querySelector('[type="submit"]').disabled = true; status.textContent = "Đang chuẩn bị ảnh…";
        try {
          const image = await prepareImage(file);
          if (ticket !== lessonImageTicket || !editor.isConnected || !state.canManage) return;
          if (!courseCoverImage(image)) throw new Error("Ảnh chưa hợp lệ hoặc quá lớn. Chọn ảnh khác.");
          lessonImage = image; imageLink.value = ""; updateImagePreview(); status.textContent = "Ảnh đã sẵn sàng.";
        } catch (error) {
          if (ticket !== lessonImageTicket || !editor.isConnected) return;
          status.textContent = error.message || "Không mở được ảnh.";
        } finally {
          if (ticket === lessonImageTicket && editor.isConnected) { lessonImageBusy = false; editor.querySelector('[type="submit"]').disabled = false; }
        }
      };
      imageLink.oninput = () => { if (imageLink.value.trim()) { lessonImageTicket++; lessonImage = ""; lessonImageBusy = false; updateImagePreview(); editor.querySelector('[type="submit"]').disabled = false; } };
      q("[data-lesson-remove]").onclick = () => { lessonImageTicket++; lessonImage = ""; lessonImageBusy = false; imageInput.value = ""; imageLink.value = ""; updateImagePreview(); q("[data-status]").textContent = ""; editor.querySelector('[type="submit"]').disabled = false; };
      q("[data-cancel]").onclick = () => { lessonImageTicket++; lessonImage = ""; lessonImageBusy = false; editing = null; render(); };
      editor.onsubmit = async event => {
        event.preventDefault();
        if (!state.canManage || lessonImageBusy) return;
        const data = Object.fromEntries(new FormData(editor));
        delete data[""];
        data.anh = lessonImage || data.anh;
        data.khoa = data.khoa.trim(); data.ten = data.ten.trim();
        for (const key of ["moTa", "noidung", "link", "anh", "ghichu"]) data[key] = data[key].trim();
        const status = q("[data-status]");
        if (!data.khoa || !data.ten || !data.noidung && !data.link) { status.textContent = "Điền tên và ít nhất một nội dung hoặc link."; return; }
        if ((data.link && !safeResourceLink(data.link)) || (data.anh && !courseCoverImage(data.anh))) { status.textContent = "Link phải bắt đầu bằng https:// và không chứa thông tin đăng nhập."; return; }
        data.thutu = Number(data.thutu); data.phan = phan; data.an = false;
        const submit = editor.querySelector('[type="submit"]'); submit.disabled = true; status.textContent = "Đang lưu…";
        try { await save(editing || null, data); lessonImageTicket++; lessonImage = ""; editing = null; opened = ""; notify("Đã lưu nội dung."); }
        catch { submit.disabled = false; status.textContent = "Chưa lưu được. Kiểm tra mạng rồi thử lại."; }
      };
    }
  }
  return { update(next) { if (state.mail !== next.mail) { unlockRequests = new Map(); category = ""; categoryChosen = false; accessEditing = false; accessDraft = null; viewerQuery = ""; accessError = ""; } state = next; if (!state.canManage) { accessEditing = false; accessDraft = null; viewerQuery = ""; coverTicket++; coverBusy = false; addingCourse = false; editingCourse = false; courseDraft = null; } render(); } };
}
