import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
const mo = async (page, vai) => { await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.vao = vai => { user = { uid: "u1" }; mail = "hv@example.com"; approved = true; isAdmin = vai === "ql"; isTeacher = vai !== "hv"; myHv = { ten: "Nguyễn An", khoi: "Khối H" }; homework = []; renderLocks("ok"); renderAccount(false); renderAccNav(); renderTiles(); window.__troLy.dangNhap({ ten: "Nguyễn An", mail, vaiTro: vai, khoi: "Khối H" }); };` }));
  await page.goto("/"); await page.waitForFunction(() => window.vao && window.__troLy); if (vai) await page.evaluate(v => window.vao(v), vai); };
const hoi = async (page, q) => { await page.locator("#tl-nd").fill(q); await page.locator("#tl-go button").click(); };
test("học viên hỏi mục ở đâu, bấm nút là tới đúng chỗ", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await mo(page, "hv");
  await page.evaluate(() => window.__troLy.mo("chat")); const chat = page.locator("#tl-chat"), cuoi = page.locator("#tl-tin .ai").last();
  await expect(page.locator("#tl-tin .tl-muc button")).toHaveCount(8); await page.screenshot({ path: test.info().outputPath("chao.png") });
  await hoi(page, "Nộp bài ở đâu?"); await expect(cuoi).toContainText("Mở Nộp bài tập"); await page.screenshot({ path: test.info().outputPath("hoi.png") });
  await cuoi.locator("[data-muc]").click(); await expect(page).toHaveURL(/#bai-tap/); await expect(chat).toBeHidden(); await expect(page.locator('#hw-filter [data-h="open"]')).toHaveAttribute("aria-selected", "true");
  await page.evaluate(() => window.__troLy.mo("chat")); await hoi(page, "bài đã chấm ở đâu"); await cuoi.locator("[data-muc]").click(); await expect(page.locator('#hw-filter [data-h="cham"]')).toHaveAttribute("aria-selected", "true");
  for (const [id, url, hien] of [["de", /#de-thi/, "#v-de-thi"], ["diem", /#tinh-diem/, "#tinh-diem"], ["lich", /#lich-hoc/, "#lich-hoc"], ["hang", /#tong-quan/, "#xep-hang"], ["tb", /#lam-viec/, "#lv-tb"], ["buoi", /#giao-trinh/, "#v-giao-trinh"], ["kho", /#(kho-mau|giao-trinh)/, "#v-giao-trinh"], ["tn", /#van-hanh/, "#v-van-hanh"]]) {
    await page.evaluate(() => window.__troLy.mo("chat")); await page.locator('#tl-chat [data-tab="tim"]').click(); if (id === "de") await page.screenshot({ path: test.info().outputPath("tim.png") });
    await page.locator(`#tl-tim [data-muc="${id}"]`).click(); await expect(page).toHaveURL(url); await expect(page.locator(hien)).toBeVisible(); await expect(chat).toBeHidden(); }
  await page.evaluate(() => { window.__troLy.mo("chat"); document.querySelector('#tl-chat [data-tab="hoi"]').click(); }); await expect(page.locator("#tl-tin .ai", { hasText: "Bé Chì đây" })).toHaveCount(1);   // mở lại không chào lần nữa
  await hoi(page, "Lịch học"); await expect(cuoi).toContainText("Lưu ảnh lịch");   // hỏi lịch vẫn hiện bảng lịch như cũ
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1); expect(loi).toEqual([]);
});
test("máy hẹp 320: thẻ và nút trong khung chat không tràn", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 }); await mo(page, "hv"); await page.evaluate(() => window.__troLy.mo("chat")); await page.screenshot({ path: test.info().outputPath("hep.png") });
  expect(await page.locator(".tl-tabs, .tl-muc button").evaluateAll(ds => ds.filter(e => e.scrollWidth > e.clientWidth + 1).length)).toBe(0);
});
test("khách: vẫn là khung tư vấn, không thấy Tìm mục", async ({ page }) => {
  await mo(page, ""); await page.locator("#tl-chat-nut").click(); await expect(page.locator('#tl-chat [data-tab="tim"]')).toBeHidden(); await expect(page.locator("#tl-tin .tl-muc")).toHaveCount(0);
  await hoi(page, "nộp bài ở đâu"); await expect(page.locator("#tl-tin .ai").last()).toContainText("Mở Đăng nhập");
});
test("Tổng quan học viên: ô hỏi Bé Chì mở đúng thẻ Hỏi đáp", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await mo(page, "hv"); await page.evaluate(() => { location.hash = "#tong-quan"; });
  const o = page.locator("[data-hoi-chi]"); await expect(o).toBeVisible(); await page.screenshot({ path: test.info().outputPath("tq.png") });
  await o.click(); await expect(page.locator("#tl-tin .tl-muc button")).toHaveCount(8); await page.locator('#tl-chat [data-tab="tim"]').click(); await page.locator("#tl-chat [data-dong]").click();
  await o.click(); await expect(page.locator("#tl-hoi")).toBeVisible(); await page.setViewportSize({ width: 320, height: 640 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1); expect(loi).toEqual([]);
});
