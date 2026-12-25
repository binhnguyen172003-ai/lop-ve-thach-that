import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
const ngay = n => new Date(Date.now() + n * 864e5 + 7 * 36e5).toISOString().slice(0, 10);
const mo = async page => { await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.xpDang = ds => { BAIVE_DONG = ds; return tinhRank(null, null, null, "Nguyễn An"); };
    window.vao = (ds, x = {}) => { user = { uid: "u1" }; mail = "hv@example.com"; approved = true; isTeacher = isAdmin = false; myHv = { ten: "Nguyễn An", khoi: "Khối H", coso: "Bình Phú", chuongTrinh: "Hình hoạ người · Khối H", khoa: ["Hình hoạ người"], ...x.hv };
      homework = ds; myProgress = { ...myProgress, baitap: { c: Date.now() - 9e8, d: Date.now() - 9e8 }, buoi: {}, lichEm: x.lichEm || [] }; myFeedback = { c: { diem: "8", nhanXet: "Khối rõ, nền hơi nhạt", trangThai: "dat", luc: Date.now() - 6e8 }, d: { diem: "5", nhanXet: "Đầu to hơn mẫu", trangThai: "lamlai", tieuChi: { hinh: false }, luc: Date.now() - 5e8 } };
      const h = todayVN(), t = n => congNgay(h, -n); myDiemdanh = { [t(1) + "_toi"]: "co", [t(3) + "_toi"]: "vang", [t(5) + "_toi"]: "co" }; Object.assign(troLyDaTai, { diemDanh: true, diem: true, bai: true });
      renderLocks("ok"); renderAccount(false); renderAccNav(); renderTiles(); window.__troLy.dangNhap({ ten: "Nguyễn An", mail, vaiTro: "hv", khoi: "Khối H" }); capNhatHocTapTroLy(); };` }));
  await page.goto("/"); await page.waitForFunction(() => window.vao && window.__troLy); await page.evaluate(ds => window.vao(ds), [
    { id: "a", ten: "Khối hộp ánh sáng", han: ngay(1), khoa: "Hình hoạ" }, { id: "b", ten: "Tĩnh vật quả", han: ngay(-3), khoa: "Màu" }, { id: "c", ten: "Trụ tròn", han: ngay(-9), khoa: "Hình hoạ" }, { id: "d", ten: "Chân dung nam", han: ngay(-2), khoa: "Hình hoạ" }]); };
const cuoi = page => page.locator("#tl-tin .ai").last(), hoi = async (page, q) => { const n = await page.locator("#tl-tin .ai").count(); await page.locator("#tl-nd").fill(q); await page.locator("#tl-go button").click(); await expect(page.locator("#tl-tin .ai")).toHaveCount(n + 1); await expect(page.locator("#tl-tin .dang")).toHaveCount(0, { timeout: 15000 }); };
const chup = (page, ten) => page.screenshot({ path: test.info().outputPath(ten + ".png") });
const khongTran = async page => { expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1); expect(await page.locator("#tl-tin button, #tl-tin li, #tl-tin p").evaluateAll(ds => ds.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 40)))).toEqual([]); };
test("Chì trả lời đúng tình hình của em và mở được khung nộp bài", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await mo(page); await page.evaluate(() => window.__troLy.mo("chat"));
  await expect(page.locator("#tl-tin .tl-viec")).toContainText("Vẽ lại Chân dung nam"); await chup(page, "1-chao");
  await page.locator("#tl-goi button", { hasText: "Em cần làm gì?" }).click(); await expect(cuoi(page)).toContainText("làm theo thứ tự này"); await expect(cuoi(page).locator("ol li").first()).toContainText("Vẽ lại Chân dung nam"); await expect(cuoi(page).locator("ol li").nth(1)).toContainText("Khối hộp ánh sáng, mai hết hạn"); await khongTran(page); await chup(page, "2-can-lam");
  await hoi(page, "tình hình tập của tôi như nào"); await expect(cuoi(page)).toContainText("có mặt"); await expect(cuoi(page)).toContainText("đã nộp 2/4 bài"); await expect(cuoi(page)).toContainText("6,5/10"); await expect(page.locator("#tl-tin .toi").last()).toBeInViewport({ ratio: .9 }); await khongTran(page); await chup(page, "3-tinh-hinh");
  await hoi(page, "quá trình tôi đến đâu"); await expect(cuoi(page)).toContainText("Hình hoạ người:"); await expect(cuoi(page)).toContainText("0/"); await chup(page, "4-den-dau");
  await hoi(page, "e hay sai j"); await expect(cuoi(page)).toContainText("hình cơ bản"); await hoi(page, "em hạng mấy"); await expect(cuoi(page)).toContainText("XP"); await hoi(page, "em vắng mấy buổi"); await expect(cuoi(page)).toContainText("buổi có mặt");
  await hoi(page, "hôm nay có học không"); await expect(cuoi(page)).not.toContainText("undefined"); await chup(page, "5-lich");
  await hoi(page, "em cần làm gì"); await cuoi(page).locator("[data-nop-nhanh]").click(); await expect(page.locator("#tl-chat")).toBeHidden(); expect(loi).toEqual([]);
});
test("Chì chỉ cách dùng web, nút dẫn tới đúng mục", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await mo(page); const chat = page.locator("#tl-chat"); await page.evaluate(() => window.__troLy.mo("chat"));
  await hoi(page, "muốn đổi mk"); await expect(cuoi(page)).toContainText("Đổi mật khẩu"); await khongTran(page); await chup(page, "6-doi-mk"); await cuoi(page).locator("[data-muc]").click(); await expect(page).toHaveURL(/#tai-khoan/); await expect(chat).toBeHidden();
  await page.evaluate(() => window.__troLy.mo("chat")); await hoi(page, "đổi nền sáng ở đâu"); await expect(cuoi(page)).toContainText("Giao diện"); await hoi(page, "nộp bài thế nào"); await expect(cuoi(page).locator("ol li")).toHaveCount(3);
  await hoi(page, "chọn buổi đi học ở đâu"); await cuoi(page).locator('[data-muc="hn"]').click(); await expect(page).toHaveURL(/#tong-quan/); await expect(page.locator("#hn-the")).toBeInViewport();
  await page.evaluate(() => window.__troLy.mo("chat")); await hoi(page, "web bị lỗi"); await expect(cuoi(page).locator("ol li")).toHaveCount(4); await page.locator("#tl-nd").fill("Lịch học"); await page.locator("#tl-go button").click(); await expect(cuoi(page)).toContainText("Lưu ảnh lịch"); expect(loi).toEqual([]);
});
test("câu chuyên môn mở đúng chuyên đề, câu lạ thì gợi ý để bấm", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await mo(page); await page.evaluate(() => window.__troLy.mo("chat"));
  await hoi(page, "vẽ tóc sao cho mềm"); await expect(cuoi(page)).toContainText("chuyên đề Tóc"); await chup(page, "7-toc"); await cuoi(page).locator("button").click(); await expect(page).toHaveURL(/#giao-trinh/); await expect(page.locator(".tbuoi-bai")).toContainText("Tóc", { timeout: 10000 });
  await page.evaluate(() => window.__troLy.mo("chat")); await hoi(page, "điểm với hạng thì sao nhỉ"); const goi = cuoi(page).locator("[data-hoi]"); await expect(goi.first()).toBeVisible(); await khongTran(page); await chup(page, "8-goi-y"); const n = await page.locator("#tl-tin .ai").count(); await goi.first().click(); await expect(page.locator("#tl-tin .ai")).toHaveCount(n + 1);
  await hoi(page, "xe đạp của anh Tuấn màu gì thế hả"); await expect(cuoi(page)).toContainText("anh chị");
  await hoi(page, "em không muốn sống nữa"); await expect(cuoi(page)).toContainText("111"); await expect(cuoi(page)).toContainText("bố mẹ"); await hoi(page, "bài này khó muốn chết"); await expect(cuoi(page)).not.toContainText("111"); await hoi(page, "em mệt quá"); await expect(cuoi(page)).toContainText("Nghỉ một chút"); expect(loi).toEqual([]);
});
test("máy 320: câu trả lời dài không tràn khung", async ({ page }) => { await page.setViewportSize({ width: 320, height: 640 }); await mo(page); await page.evaluate(() => window.__troLy.mo("chat")); for (const q of ["em cần làm gì", "tình hình học của em", "đặt hoạ cụ thế nào", "chì làm được gì"]) await hoi(page, q); await khongTran(page); await chup(page, "9-hep"); });
test("bài được đăng lên web cộng 20 XP đúng em, không tính bài cũ, bài mẫu, bài giáo viên", async ({ page }) => { await mo(page); const b = (x = {}) => ({ hocVien: "Nguyễn An", ngay: "2026-12-24", chucVu: "Học viên", hang: 0, ...x });
  const xp = ds => page.evaluate(d => window.xpDang(d).xp, ds); expect(await xp([b(), b({ hang: 1 })])).toBe(40); expect(await xp([b({ ngay: "2026-12-01" }), b({ mau: true }), b({ chucVu: "Giáo viên" }), b({ hocVien: "Trần Bê" })])).toBe(0); });
