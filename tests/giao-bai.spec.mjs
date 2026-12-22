import { test, expect } from "./khong-mang-that.mjs";
import { readFile } from "node:fs/promises";
test("giao bài theo khoá kèm ảnh đề, học viên đúng khoá mới thấy", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message));
  await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => {
    const s = await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8");
    await r.fulfill({ contentType: "text/javascript", body: s + `
      window.kho = {}; window.gv = () => { user = { uid: "u", displayName: "GV" }; mail = "gv@x"; approved = isTeacher = true; needVerify = false; db = {};
        let n = 0; collection = (_, c) => c; doc = (...a) => { const p = a.length === 1 ? a[0] + "/bai" + ++n : a.slice(1).join("/"); return { path: p, id: p.split("/").pop() }; };
        writeBatch = () => { const o = []; return { set: (r, d) => o.push([r.path, d]), delete: r => o.push([r.path]), commit: async () => o.forEach(([p, d]) => { if (d) window.kho[p] = d; else delete window.kho[p]; }) }; };
        getDoc = async r => ({ exists: () => !!window.kho[r.path], data: () => window.kho[r.path] });
        roster = [{ id: "a", ten: "An", namSinh: 2009, coso: "Bình Phú" }, { id: "b", ten: "Bình", namSinh: 2010, coso: "Kim Quan" }, { id: "c", ten: "Chi", namSinh: 2011, coso: "Kim Quan" }, { id: "d", ten: "Dũng" }];
        lessons = [{ id: "1", khoa: "Màu", ten: "x" }]; renderLessons(); applyKhoa(); };
      window.nap = () => { homework = Object.entries(window.kho).filter(([, d]) => d.han).map(([p, d]) => ({ id: p.split("/")[1], ...d })); renderHomework(); };
      window.sua = () => moSuaBaiTap(homework[0], false);
      const applyKhoa = () => { document.querySelector("#bt-body").hidden = false; document.querySelectorAll("#v-bai-tap [data-teacher]").forEach(e => e.hidden = false); document.querySelector("#v-bai-tap [data-lock]").hidden = true; document.querySelector("#hw-composer").open = true; renderHomework(); };` });
  });
  await page.goto("/#bai-tap"); await page.waitForFunction(() => window.gv); await page.waitForTimeout(800); await page.evaluate(() => window.gv());
  await expect(page.locator("#bk-so")).toContainText("4 học viên");
  await page.locator('#bk-ds label', { hasText: "2K9" }).click(); await page.locator('#bk-ds label', { hasText: "2K10" }).click();
  await expect(page.locator("#bk-so")).toContainText("2 học viên sẽ nhận bài. 1 bạn chưa có năm sinh");
  await expect(page.locator('#bk-ds input[value="0"]')).not.toBeChecked();
  await page.locator("#bt-ten").fill("Di sản văn hoá Việt Nam"); await page.locator("#bt-han").fill("2027-12-28");
  await page.locator("[data-de-kieu]").click(); await expect(page.locator("#bd-khung")).toHaveValue("Hình vuông 25 × 25 cm");
  await page.locator("#bt-submit").click(); await expect(page.locator("#bt-status")).toContainText("chưa có phần Đề bài");
  await page.locator("#bd-de").fill("Anh (chị) hãy sáng tạo một bài trang trí màu với chủ đề “Di sản văn hoá Việt Nam”, dùng các hình cơ bản kết hợp đường thẳng và đường cong.");
  await page.waitForTimeout(400); await page.locator("#bt-de").scrollIntoViewIfNeeded();
  await page.locator(".hw-compose").screenshot({ path: test.info().outputPath("form.png") });
  await page.locator("#bt-submit").click(); await expect(page.locator("#bt-status")).toContainText("Đã giao bài");
  const kq = await page.evaluate(() => window.kho); const [ma] = Object.keys(kq);
  expect(kq[ma].khoaHV).toEqual([2009, 2010]); const anh = kq["baitap/_de-" + ma.split("/")[1]].anh; expect(anh).toMatch(/^data:image\/(webp|jpeg)/); expect(anh.length).toBeLessThan(600001);
  await expect(page.locator('#bk-ds input[value="0"]')).toBeChecked();   // giao xong trở về Tất cả
  await page.evaluate(() => window.nap()); await expect(page.locator(".hw-de img")).toBeVisible();
  await expect(page.locator(".hw .eyebrow").first()).toContainText("2K9, 2K10"); await expect(page.locator(".hw-stats")).toContainText("0/2 đã nộp");
  await page.locator("#hw-list").screenshot({ path: test.info().outputPath("bai.png") });
  // Sửa bài: ảnh và khoá còn nguyên; bỏ ảnh thì ảnh bị xoá
  await page.evaluate(() => window.sua()); await expect(page.locator("#bd-hinh")).toBeVisible(); await expect(page.locator('#bk-ds input[value="2010"]')).toBeChecked();
  await page.locator("#bd-bo").click(); await page.locator("#bt-submit").click(); await expect(page.locator("#bt-status")).toContainText("Đã lưu");
  expect(await page.evaluate(() => Object.keys(window.kho).length)).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy(); expect(loi).toEqual([]);
});
