// Em mới vào lớp: Tổng quan có 3 bước bắt đầu, phần phụ gập lại; nộp bài rồi thì thẻ biến mất. Dữ liệu giả.
import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
test("em mới thấy 3 bước, làm xong tự tích; nút Thêm mở được hạng, Bé Chì", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.hv = nop => { db = {}; doc = (_, ...p) => p.join("/"); collection = (_, c) => c; query = c => c; where = orderBy = limit = () => 0; onSnapshot = () => () => {}; getDoc = async () => ({ exists: () => false, data: () => ({}) }); setDoc = async () => {}; user = { displayName: "Em Thử", email: "e@x" }; mail = "e@x"; approved = true; isTeacher = isAdmin = needVerify = false; myHv = { ten: "Nguyễn Em Thử", coso: "Bình Phú", khoi: "Khối H", chuongTrinh: "Luyện thi Khối H" };
      homework = [{ id: "h1", ten: "Tĩnh vật", khoa: "Hình hoạ cơ bản", han: "2099-01-01" }]; myFeedback = {}; myProgress = { bai: {}, baitap: nop ? { h1: 1 } : {}, xem: {}, buoi: {} }; renderLocks("ok"); renderAccNav(); renderTiles(); };` }));
  await page.goto("/#tong-quan"); await page.waitForFunction(() => window.hv); await page.evaluate(() => { localStorage.removeItem("lvkv-mo-buoi-e@x"); hv(); });
  const b = page.locator(".dash-moi li"); await expect(b).toHaveCount(3); await page.locator("[data-bd-lich]").click(); await page.locator("[data-hn-buoi]").first().click(); await expect(b.nth(0)).toHaveClass(/xong/);
  await page.locator("[data-bd-mo]").click(); await expect(page).toHaveURL(/#giao-trinh$/); await page.evaluate(() => { location.hash = "#tong-quan"; }); await expect(b.nth(1)).toHaveClass(/xong/);
  if (page.viewportSize().width <= 640) {
    await expect(page.locator("#dash-nua")).not.toHaveAttribute("open", ""); await expect(page.locator("#tl-chat-nut")).toBeVisible(); await expect(page.locator("#tab-duoi a span").nth(1)).toBeVisible();
    await page.locator('#tab-duoi [href="#them"]').click(); await page.locator('.them-luoi [href="#xep-hang"]').click(); await expect(page.locator("#xep-hang")).toBeVisible();
    await page.locator('#tab-duoi [href="#them"]').click(); await page.locator('.them-luoi [data-tl="chat"]').click(); await expect(page.locator("#tl-chat")).toBeVisible();
  }
  await page.evaluate(() => { location.hash = "#tong-quan"; document.querySelector("#tl-chat").hidden = true; }); await page.locator(".dash-tat [data-tinh-diem]").click(); await expect(page.locator(".dash-mt select")).toBeInViewport();
  await page.evaluate(() => hv(true)); await expect(b).toHaveCount(0); await expect(page.locator(".dash-truoc")).toContainText("Học tiếp"); await expect(page.locator(".dash-truoc .btn")).toHaveCount(1); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); expect(loi).toEqual([]);
});
test("học viên đã vào lớp mở web là vào thẳng Tổng quan; khách và anh chị vẫn thấy trang chủ, bấm tên lớp vẫn về trang chủ", async ({ page }) => {
  await page.route("https://**/*", r => r.abort()); const mo = async p => { await page.goto("/offline.html"); await page.evaluate(p => p ? localStorage.setItem("lvkv-phien", JSON.stringify(p)) : localStorage.removeItem("lvkv-phien"), p); await page.goto("/"); };
  await mo(null); await expect(page.locator("#v-home")).toBeVisible();
  await mo({ mail: "a@x", ten: "A", approved: true, isTeacher: true }); await expect(page).not.toHaveURL(/tong-quan/);
  await mo({ mail: "a@x", ten: "A", approved: true, hv: { ten: "A" } }); await expect(page).toHaveURL(/#tong-quan$/); await page.locator("nav .brand").first().click(); await expect(page.locator("#v-home")).toBeVisible();
});
test("Bài tập: bài quá hạn chưa nộp nằm trong Cần làm; vừa nộp thì còn ở lại, số đếm giảm; bảng trung bình cộng đúng tổng", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.hv = nop => { db = {}; doc = (_, ...p) => p.join("/"); collection = (_, c) => c; query = c => c; where = orderBy = limit = () => 0; onSnapshot = () => () => {}; getDoc = async () => ({ exists: () => false, data: () => ({}) }); setDoc = async () => {}; user = { displayName: "Em Thử", email: "e@x" }; mail = "e@x"; approved = true; isTeacher = isAdmin = needVerify = false; myHv = { ten: "Nguyễn Em Thử", coso: "Bình Phú", khoi: "Khối V", truongThi: "HAU" };
      homework = [{ id: "cu", ten: "Bài quá hạn", khoa: "Hình hoạ cơ bản", han: "2020-01-01" }, { id: "moi", ten: "Bài còn hạn", khoa: "Hình hoạ cơ bản", han: "2099-01-01" }]; myFeedback = {}; myProgress = { bai: {}, baitap: nop || {}, xem: {}, buoi: {}, mucTieu: { cach: "HAU-V", nganh: "Kiến trúc", toan: "8", m2: "7", mt1: "3", mt2: "3,5" } }; renderLocks("ok"); renderAccNav(); renderTiles(); renderHomework(); };` }));
  await page.goto("/#bai-tap"); await page.waitForFunction(() => window.hv); await page.evaluate(() => hv());
  await expect(page.locator("#hw-list .hw h3")).toHaveText(["Bài còn hạn", "Bài quá hạn"]); await expect(page.locator("#hw-count-open")).toHaveText("2"); await expect(page.locator('#hw-filter [data-h="past"]')).toBeHidden();
  await page.evaluate(() => hv({ cu: Date.now() })); await expect(page.locator("#hw-list .hw")).toHaveCount(2); await expect(page.locator("#hw-count-open")).toHaveText("1");
  await page.evaluate(() => { hv({ cu: Date.now() - 864e5 }); }); await expect(page.locator("#hw-list .hw h3")).toHaveText(["Bài còn hạn"]);
  await page.evaluate(() => { location.hash = "#tong-quan"; }); await expect(page.locator(".dash-mt .tb-chung")).toContainText("7,1"); await expect(page.locator(".dash-mt .tb-chung")).toContainText("28,40/40"); await expect(page.locator(".dash-mt .tb-nhom")).toHaveCount(2); expect(loi).toEqual([]);
});
test("mở thẳng mục trong lớp: không dựng trang giới thiệu trước; về trang chủ vẫn tính điểm được", async ({ page }) => {
  await page.route("https://**/*", r => r.abort()); await page.route("**/assets/js/app.js?*", async r => { await new Promise(x => setTimeout(x, 900)); await r.continue(); });
  page.goto("/#tong-quan").catch(() => {}); await expect(page.locator("#dang-mo")).toBeVisible(); await expect(page.locator("#v-home")).toBeHidden();
  await expect(page.locator("#v-tong-quan")).toBeVisible(); await expect(page.locator("#dang-mo")).toHaveCount(0);
  await page.evaluate(() => { location.hash = "#tinh-diem"; }); await expect(page.locator("#dd-box [data-dt-truong]").first()).toBeVisible();
});
