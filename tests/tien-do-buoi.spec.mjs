// Tiến độ ở Tổng quan (học viên) và bảng Quản lý phải tính theo buổi của giáo trình mới. Dữ liệu giả.
import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
test("nộp xong buổi thì Tổng quan và Quản lý cùng tăng; 4 tuần không điểm danh thì không đoán % đỗ", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.dat = gv => { db = {}; doc = (_, ...p) => p.join("/"); setDoc = async () => {}; collection = (_, c) => c; query = c => c; onSnapshot = () => () => {}; user = { displayName: "Thử" }; mail = "an@x"; approved = true; isTeacher = isAdmin = gv;
      myHv = { ten: "Nguyễn An", chuongTrinh: "Luyện thi Khối H", coso: "Bình Phú" }; const T = Date.now(); myProgress = { bai: {}, xem: {}, buoi: { "keo-net-dan-net": T, "khoi-lap-phuong": T }, baitap: { "buoi-keo-net-dan-net-lop": T, "buoi-keo-net-dan-net-nha": T } };
      homework = []; lessons = []; roster = [{ id: "an@x", ...myHv }]; progressAll = { "an@x": myProgress }; diemdanhAll = { "an@x": { ["2026-10-20_toi"]: "vang", ["2026-10-21_toi"]: "vang" } }; feedbackAll = {};
      ["roster","attendance","progress","feedback"].forEach(k => { staffReady.add(k); staffSynced.add(k); }); window.__rosterReady = true; renderTiles(); if (gv) renderQL(); };` }));
  await page.goto("/#tong-quan"); await page.waitForFunction(() => window.dat); await page.evaluate(() => dat(false));
  const td = page.locator("#dash .dash-td"); await expect(td).toContainText("2/194 buổi"); await expect(td).toContainText("Buổi 3: Khối cầu"); await expect(page.locator("#dash .dash-monb").first()).toContainText("2/62 buổi");
  await page.goto("/#duyet"); await page.evaluate(() => dat(true));
  const h = page.locator("#ql-tong .ql-bang tbody tr"); await expect(h).toContainText("2/194 buổi"); await expect(h).toContainText("Chưa giao bài"); await expect(h).toContainText("2 bài theo buổi"); await expect(h).toContainText("Chưa đủ dữ liệu");
  await expect(page.locator(".ql-thieu")).toContainText("1/1 em"); expect(loi).toEqual([]);
});
