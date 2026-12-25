// Mục "Từ buổi đầu đến bây giờ": khách chỉ thấy khi có bài, quản lý thêm và xoá được, không lẫn vào phòng tranh. Dữ liệu giả.
import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
test.use({ serviceWorkers: "block" });
test("quản lý thêm hai ảnh, khách thấy, xoá thì ẩn", async ({ page }) => {
  await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `;window.kho = {}; db = {}; collection = (_, c) => c; doc = (_, a, b) => a + "/" + b; addDoc = async (c, d) => { kho[c + "/m1"] = d; return { id: "m1" }; }; deleteDoc = async p => { delete kho[p]; };
    window.vai = q => { mail = q ? "boss@x" : ""; isAdmin = isTeacher = q; dispatchEvent(new Event("vaitro-doi")); }; window.tranh = () => BAIVE_DONG.length;` }));
  await page.goto("/#bang-vang"); await page.waitForFunction(() => window.vai); const m = page.locator("#tien-bo"); await expect(m).toBeHidden();
  await page.evaluate(() => vai(true)); await expect(m).toBeVisible(); const so = await page.evaluate(() => tranh()); await m.getByRole("button", { name: "+ Thêm bài tiến bộ" }).click(); const h = page.locator(".hop");
  await h.locator("[data-f=anhDau]").setInputFiles("assets/img/hinh-hoa-tuong.png"); await h.locator("[data-f=anh]").setInputFiles("assets/img/icon-512.png"); await expect(h.locator(".tbo-chon img")).toHaveCount(2);
  await h.locator("[name=lucNay]").fill("Sau 3 tháng"); await h.locator("[name=dongY]").check(); await page.screenshot({ path: test.info().outputPath("form.png") }); await h.getByRole("button", { name: "Đăng lên trang chủ" }).click();
  await expect(m.locator(".tbo")).toHaveCount(1); await expect(m).toContainText("Học viên của lớp"); const d = await page.evaluate(() => kho["baive/m1"]); expect([d.kieu, d.nguoi, d.hang, d.anh.length + d.anhDau.length < 950000]).toEqual(["tienbo", "boss@x", 0, true]); expect(await page.evaluate(() => tranh())).toBe(so);
  await page.evaluate(() => vai(false)); await expect(m.locator(".tbo")).toHaveCount(1); await expect(m.locator("[data-tbo-xoa]")).toHaveCount(0); await m.scrollIntoViewIfNeeded(); await page.screenshot({ path: test.info().outputPath("khach.png") }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await page.evaluate(() => vai(true)); await m.locator("[data-tbo-xoa]").click(); await m.locator("[data-tbo-xoa]").click(); await page.evaluate(() => vai(false)); await expect(m).toBeHidden();
});
