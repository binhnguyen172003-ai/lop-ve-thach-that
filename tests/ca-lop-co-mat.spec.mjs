import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
test.use({ serviceWorkers: "block" });
test("Cả lớp có mặt: bấm hai lần mới ghi, chừa em đã tích và em báo nghỉ, hoàn tác được; ca lạ đông em thì không có nút", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.ghi = []; onSnapshot = () => () => {}; deleteField = () => "XOA"; doc = (_, ...p) => p.join("/"); writeBatch = () => { const l = []; return { set: (p, d) => l.push([p, d]), commit: async () => { window.ghi.push(l); } }; };
    window.ql = n => { user = { displayName: "Bình", email: "b@x" }; mail = "b@x"; isAdmin = isTeacher = true; db = {}; ["roster","attendance","progress","feedback"].forEach(k => { staffReady.add(k); staffSynced.add(k); }); window.__rosterReady = true;
      roster = Array.from({ length: n }, (_, i) => ({ id: "e" + i, ten: "Em " + String(i).padStart(2, "0"), coso: "Bình Phú", namSinh: 2009 })); diemdanhAll = {}; ngayNghi = [];
      $("#v-diem-danh").hidden = false; document.querySelectorAll("[data-teacher],[data-admin]").forEach(x => x.hidden = false); renderAttend();
      const key = $("#dd-ngay").value + "_" + $("#dd-ca").value; diemdanhAll = { e0: { [key]: "vang" } }; progressAll = { e1: { hoiDi: { [key]: "nghi" } } }; if (n > 20) { diemdanhAll = {}; progressAll = {}; } renderAttend(); };` }));
  await page.goto("/"); await page.waitForFunction(() => window.ql); await page.evaluate(() => window.ql(5));
  const nut = page.locator("#dd-ca-lop"); await expect(nut).toHaveText("3 em còn lại có mặt");
  await nut.click(); expect(await page.evaluate(() => window.ghi.length)).toBe(0); await nut.click();
  const g = await page.evaluate(() => window.ghi[0]); expect(g.map(x => x[0])).toEqual(["diemdanh/e2", "diemdanh/e3", "diemdanh/e4"]); expect(Object.values(g[0][1])).toEqual(["co", "Bình Phú"]);
  await expect(nut).toHaveCount(0); await page.locator("#dd-hoan").click(); expect(await page.evaluate(() => Object.values(window.ghi[1][0][1]))).toEqual(["XOA", "XOA"]);
  await expect(nut).toHaveText("3 em còn lại có mặt"); await expect(page.locator("#dd-hoan")).toHaveCount(0);
  await page.evaluate(() => window.ql(30)); await expect(page.locator("#dd-list .dd-hv")).toHaveCount(30); await expect(nut).toHaveCount(0); expect(loi).toEqual([]);
});
