import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
test.use({ serviceWorkers: "block" });
test("quản lý cho tạm nghỉ, danh sách điểm danh bỏ em ra, bấm đi học lại thì trở về; học viên thấy lời báo", async ({ page }, info) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.ghi = []; collection = (_, c) => c; query = c => c; onSnapshot = () => () => {}; window.ql = () => { user = { displayName: "Bình", email: "b@x" }; mail = "b@x"; isAdmin = isTeacher = true; db = {}; doc = (_, ...p) => p.join("/"); setDoc = async (p, d) => { window.ghi.push([p, d]); };
      ["roster","attendance","progress","feedback"].forEach(k => { staffReady.add(k); staffSynced.add(k); }); window.__rosterReady = true;
      roster = ["An", "Bi", "Chi"].map((t, i) => ({ id: t + "@x", ten: "Nguyễn " + t, coso: "Bình Phú", namSinh: 2009 })); homework = [{ id: "h1", ten: "Bài 1", khoa: "Hình hoạ", han: todayVN() }];
      ["#v-duyet", "#v-diem-danh"].forEach(s => { $(s).hidden = false; }); document.querySelectorAll("[data-teacher],[data-admin]").forEach(x => x.hidden = false); renderRoster(); renderAttend(); };
    window.vangLui = () => { const d = n => congNgay(todayVN(), -n), dd = { [d(3) + "_toi"]: "vang", [d(4) + "_toi"]: "vang" }; return [{}, { tamNghi: [{ tu: d(6), den: todayVN() }] }].map(h => thongKe(dd, h, {}).streak); };
    window.nhan = () => nhanBai(homework[0], roster[0]); window.hv = () => { isAdmin = isTeacher = false; approved = true; myHv = roster[0]; mail = "An@x"; return theHomNay(); };` }));
  await page.goto("/"); await page.waitForFunction(() => window.ql); await page.evaluate(() => window.ql());
  await expect(page.locator("#dd-list .dd-hv")).toHaveCount(3);
  await page.locator('#ql-tong [data-nghi="An@x"]').click(); await expect(page.locator("#f-tam")).toBeVisible();
  await page.locator('#f-tam [data-n="thang"]').click(); await expect(page.locator('#f-tam [name=den]')).toHaveValue(/-01$/); await page.locator('#f-tam [name=lyDo]').fill("bận <b>thi</b>");
  await page.screenshot({ path: info.outputPath("hop.png") }); await page.locator("#f-tam [type=submit]").click(); await expect(page.locator("#f-tam")).toHaveCount(0);
  await expect(page.locator("#dd-list .dd-hv")).toHaveCount(2); await expect(page.locator(".dd-tam")).toContainText("1 bạn tạm nghỉ");
  await expect(page.locator("#ql-tong .hv-tam")).toContainText("bận <b>thi</b>"); await expect(page.locator("#ql-tong .ql-kpi")).toContainText("1 tạm nghỉ"); expect(await page.evaluate(() => window.nhan())).toBe(false);
  await page.locator("#ql-tong").screenshot({ path: info.outputPath("bang.png") }); await page.locator("#dd-sum").screenshot({ path: info.outputPath("dd.png") });
  await page.locator('#ql-tong [data-nghi="An@x"]').click(); await page.locator("#f-tam [data-lai]").click(); await expect(page.locator("#dd-list .dd-hv")).toHaveCount(3);
  expect((await page.evaluate(() => window.ghi)).map(g => [g[0], g[1].tamNghi.length])).toEqual([["hocvien/An@x", 1], ["hocvien/An@x", 0]]);
  await page.locator('#ql-tong [data-nghi="An@x"]').click(); await page.locator("#f-tam [type=submit]").click(); await expect(page.locator("#f-tam")).toHaveCount(0);
  expect(await page.evaluate(() => window.vangLui())).toEqual([2, 0]);
  const html = await page.evaluate(() => window.hv()); expect(html).toContain("Em đang tạm nghỉ"); expect(html).toContain("nhắn anh"); expect(loi).toEqual([]);
});
