import { test, expect } from "./khong-mang-that.mjs";
import { readFile } from "node:fs/promises";
test("Giáo trình gộp theo buổi: đủ môn, lý thuyết nằm trong chuyên đề", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message));
  await page.route("https://**/*", r => r.abort());
  await page.addInitScript(() => localStorage.setItem("lvkv-phien", JSON.stringify({ mail: "fixture@example.com", ten: "Thử", approved: true, hv: { ten: "Thử", namSinh: 2011 } })));
  await page.route("**/assets/js/app.js?*", async r => { const s = await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8");
    await r.fulfill({ contentType: "text/javascript", body: s + `
      window.gtNap = () => { lessons = [{id:"hh-quy-trinh",khoa:"Hình hoạ cơ bản",ten:"Quy trình một bài hình hoạ",loai:"quy-trinh",buoc:["Dựng hình","Kiểm tra"]},{id:"x1",khoa:"Hình hoạ cơ bản",ten:"Bài riêng",loai:"noi-dung",buoc:["x"]},{id:"bcm-trinh-tu",khoa:"Màu & bố cục màu",ten:"Trình tự bố cục màu",loai:"quy-trinh",buoc:["y"]}]; course=null; renderLessons(); };` }); });
  await page.goto("/#giao-trinh"); await page.waitForFunction(() => window.gtNap); await page.evaluate(() => gtNap());
  await expect(page.locator(".tbuoi-bai h2")).toContainText("Buổi 1");
  await page.screenshot({ path: "/tmp/g1.png" });
  await page.click('.tbuoi-doc [data-tbuoi-lt="hh-quy-trinh"]'); await expect(page.locator(".tbuoi-bai h2")).toHaveText("Quy trình một bài hình hoạ");
  await page.click('#course-tabs [data-c="Màu & bố cục màu"]');
  await expect(page.locator(".tbuoi-ds-trong")).toContainText("Vòng tròn 12 màu");
  await page.evaluate(() => document.querySelector('.tbuoi-ds').open = true); await page.click('[data-tbuoi="bcm-cat-noi"]'); await expect(page.locator(".tbuoi-doc")).toContainText("Trình tự bố cục màu");
  await page.screenshot({ path: "/tmp/g2-" + test.info().project.name + ".png" });
  await page.click('#course-tabs [data-c="Hình hoạ người · Khối H"]'); await expect(page.locator(".tbuoi-ds-trong h3")).toHaveCount(11);
  await page.goto("/#theo-buoi"); await page.waitForTimeout(500); expect(page.url()).toContain("#giao-trinh");
  expect(loi).toEqual([]);
});
