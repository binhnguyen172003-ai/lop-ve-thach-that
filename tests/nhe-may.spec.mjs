// Bảng dài và điểm danh: bấm là đổi ngay, không vẽ lại cả danh sách; phần chưa mở thì chưa dựng. Dữ liệu giả.
import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
test("điểm danh bấm đổi ngay, vẽ lại một lần; bảng học viên dựng 20 bạn trước, tìm vẫn thấy đủ", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: (await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8")).replace("function renderAttend() {", "function renderAttend() { window.soVe = (window.soVe || 0) + 1;") + `
    window.dat = () => { db = {}; doc = (_, ...p) => p.join("/"); collection = (_, c) => c; query = c => c; onSnapshot = () => () => {}; window.ghi = []; writeBatch = () => ({ set: (p, d) => ghi.push([p, d]), commit: async () => {} }); setDoc = async (p, d) => { ghi.push([p, d]); }; user = { displayName: "Bình" }; mail = "b@x"; approved = isTeacher = isAdmin = true;
      roster = Array.from({ length: 64 }, (_, i) => ({ id: "hv" + i + "@x", gmail: "hv" + i + "@x", ten: "Học viên " + String(i).padStart(2, "0"), coso: "Bình Phú", chuongTrinh: "Luyện thi Khối H" })); diemdanhAll = {}; progressAll = {}; feedbackAll = {}; teachers = [];
      ["roster","attendance","progress","feedback"].forEach(k => { staffReady.add(k); staffSynced.add(k); }); window.__rosterReady = true; document.querySelectorAll("[data-teacher],[data-admin]").forEach(x => x.hidden = false); ["#v-diem-danh", "#v-duyet"].forEach(s => $(s).querySelectorAll("[hidden]").forEach(x => x.hidden = false)); renderAttend(); renderRoster(); };` }));
  await page.goto("/#diem-danh"); await page.waitForFunction(() => window.dat); await page.evaluate(() => { dat(); window.soVe = 0; });
  await expect(page.locator("#dd-list .dd-hv")).toHaveCount(64); await expect(page.locator("#dd-watch table")).toHaveCount(0);
  const kq = await page.evaluate(() => { const b = i => document.querySelector(`#dd-list [data-dd="hv${i}@x"][data-v="co"]`); [0, 1, 2, 3, 4].forEach(i => b(i).click()); return { bam: [0, 1, 2, 3, 4].every(i => b(i).getAttribute("aria-pressed") === "true"), so: document.querySelector("#dd-sum .dds.co b").textContent, ve: window.soVe }; });
  expect(kq).toEqual({ bam: true, so: "5", ve: 0 }); expect(await page.evaluate(() => ghi.length)).toBe(5);
  await expect.poll(() => page.evaluate(() => window.soVe)).toBe(1); await expect(page.locator("#dd-sum .dds.co b")).toHaveText("5");
  await page.locator("#dd-watch-o > summary").click(); await expect(page.locator("#dd-watch table tbody tr")).toHaveCount(64);
  await page.goto("/#duyet"); await expect(page.locator("#roster tbody tr.hv-dong")).toHaveCount(20);
  await page.evaluate(() => { const o = document.querySelector("#ql-tim"); o.value = "hv63@x"; o.dispatchEvent(new Event("input")); });
  await expect(page.locator("#roster tbody tr.hv-dong:not([hidden])")).toHaveCount(1);
  const k = page.locator('#roster [data-kcm="hv63@x"]'); await k.locator("summary").click(); await expect(k.locator(".khoa-cap input")).toHaveCount(6); await k.locator(".khoa-cap label").last().click();
  await expect.poll(() => page.evaluate(() => ghi.at(-1)[0])).toBe("hocvien/hv63@x"); expect(loi).toEqual([]);
});
