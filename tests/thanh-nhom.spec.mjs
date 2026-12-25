// Điều hướng học viên (25/12/2026): thanh mục máy tính chia nhóm như thanh tác vụ, điện thoại dùng thanh dưới và bảng Thêm chia nhóm. Dữ liệu giả.
import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
const mo = async (page, hash) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.hv = () => { db = {}; doc = (_, ...p) => p.join("/"); collection = (_, c) => c; query = c => c; where = orderBy = limit = () => 0; onSnapshot = () => () => {}; getDoc = async () => ({ exists: () => false, data: () => ({}) }); setDoc = async () => {}; user = { uid: "u1", displayName: "Em Thử", email: "e@x" }; mail = "e@x"; approved = true; isTeacher = isAdmin = needVerify = false; myHv = { ten: "Nguyễn Em Thử", coso: "Bình Phú", khoi: "Khối H", chuongTrinh: "Luyện thi Khối H" };
      homework = [{ id: "h1", ten: "Tĩnh vật", khoa: "Hình hoạ cơ bản", han: "2099-01-01" }]; myFeedback = {}; myProgress = { bai: {}, baitap: { h1: 1 }, xem: {}, buoi: {} }; renderLocks("ok"); renderAccount(false); renderAccNav(); renderTiles(); window.__troLy?.dangNhap?.({ ten: "Nguyễn Em Thử", mail, vaiTro: "hv" }); };` }));
  await page.goto("/" + hash); await page.waitForFunction(() => window.hv); await page.evaluate(() => { localStorage.setItem("lvkv-mo-buoi-e@x", 1); hv(); }); await page.waitForTimeout(400);
  return loi;
};
const tran = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test("máy tính: thanh mục chia nhóm Học, Lớp, Thi cử, Khác; sang Lịch học vẫn còn thanh để quay lại", async ({ page }, info) => {
  test.skip(page.viewportSize().width <= 760, "chỉ máy tính");
  const loi = await mo(page, "#tong-quan"); const nav = page.locator("#acc-nav");
  await expect(nav).toBeVisible();
  await expect(nav.locator(".acc-nhom:visible")).toHaveText(["Học", "Lớp", "Thi cử", "Khác"]);
  for (const h of ["#tong-quan", "#bai-tap", "#lam-viec", "#lich-hoc", "#hoa-cu", "#tinh-diem", "#xep-hang", "#tai-khoan"]) await expect(nav.locator(`a[href="${h}"]`)).toBeVisible();
  await expect(nav.locator('a[href="#diem-danh"], a[href="#duyet"]')).toHaveCount(2); await expect(nav.locator('a[href="#diem-danh"]:visible, a[href="#duyet"]:visible')).toHaveCount(0);   // mục của anh chị không hiện với học viên
  await page.screenshot({ path: info.outputPath("may-tinh-tong-quan.png") });
  await nav.locator('a[href="#lich-hoc"]').click(); await expect(page).toHaveURL(/#lich-hoc$/); await expect(page.locator("#lich-hoc")).toBeVisible(); await expect(nav).toBeVisible();
  await page.waitForTimeout(600); await page.screenshot({ path: info.outputPath("may-tinh-lich-hoc.png") });
  await nav.locator('a[href="#bai-tap"]').click(); await expect(page).toHaveURL(/#bai-tap$/); await expect(nav.locator('a[href="#bai-tap"]')).toHaveAttribute("aria-current", "page");
  await nav.locator('a[href="#tinh-diem"]').click(); await page.waitForTimeout(500); await page.screenshot({ path: info.outputPath("may-tinh-tinh-diem.png") });
  expect(await tran(page)).toBeLessThanOrEqual(1); expect(loi).toEqual([]);
});

test("điện thoại: không có thanh mục trên, bảng Thêm chia nhóm không trùng mục, ảnh đại diện vào thẳng Tài khoản", async ({ page }, info) => {
  test.skip(page.viewportSize().width > 760, "chỉ điện thoại");
  const loi = await mo(page, "#tong-quan");
  await expect(page.locator("#acc-nav")).toBeHidden(); await expect(page.locator("#tab-duoi")).toBeVisible();
  await expect(page.locator(".dash-nhanh")).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("dien-thoai-tong-quan.png"), fullPage: true });
  await page.locator('#tab-duoi [href="#them"]').click(); const hop = page.locator(".hop-ov");
  await expect(hop.locator(".them-nhom")).toHaveText(["Lớp", "Thi cử", "Xem thêm"]);
  const href = await hop.locator(".them-luoi a").evaluateAll(ds => ds.map(a => a.getAttribute("href")));
  expect(href.length).toBe(new Set(href).size);   // không mục nào lặp lại
  for (const h of ["#lich-hoc", "#hoa-cu", "#xep-hang", "#tai-khoan"]) expect(href).toContain(h);
  await expect(hop.locator("[data-tinh-diem]")).toHaveCount(1); await expect(hop.locator('[data-tl="chat"]')).toHaveCount(1);
  await page.screenshot({ path: info.outputPath("dien-thoai-them.png") });
  await hop.locator('a[href="#xep-hang"]').click(); await expect(page.locator("#xep-hang")).toBeVisible();
  await page.evaluate(() => { location.hash = "#tong-quan"; document.querySelector("#nav-acct").classList.add("has-ka"); }); await page.locator("#nav-acct").click();
  await expect(page).toHaveURL(/#tai-khoan$/); await expect(page.locator("#acct-p")).toBeHidden();
  await page.setViewportSize({ width: 320, height: 640 }); await page.evaluate(() => { location.hash = "#tong-quan"; }); await page.waitForTimeout(300);
  expect(await tran(page)).toBeLessThanOrEqual(1); expect(loi).toEqual([]);
});

test("Bé Chì của học viên: 6 nút nhanh, nút Xem tất cả mục mở thẻ Tìm mục", async ({ page }, info) => {
  const loi = await mo(page, "#tong-quan");
  await page.evaluate(() => window.__troLy.mo("chat")); await expect(page.locator("#tl-tin .tl-muc button")).toHaveCount(6);
  await expect(page.locator("#tl-tin .tl-muc button")).toHaveText([/Nộp bài tập/, /Bài đã chấm/, /Bài học/, /Lịch học/, /Đặt hoạ cụ/, /Nhắn tin anh chị/]);
  await page.screenshot({ path: info.outputPath("be-chi.png") });
  await page.locator("[data-xem-tim]").click(); await expect(page.locator("#tl-tim")).toBeVisible(); await expect(page.locator('#tl-tim [data-muc="de"]')).toBeVisible();
  expect(loi).toEqual([]);
});
