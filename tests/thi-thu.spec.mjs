// Thi thử: phòng thi tự luyện có đồng hồ, và đợt thi của lớp mở phòng trước 15 phút, đúng giờ mới hiện đề. Dữ liệu giả, giờ giả.
import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
test.use({ serviceWorkers: "block" });
const mo = async (page, { gv = false, luc = "2026-12-27T01:00:00Z", kho = {} } = {}) => {
  await page.clock.install({ time: new Date(luc) }); await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.kho = {}; window.dat = (gv, k) => { Object.assign(kho, k); const nghe = []; let so = 0; db = {}; collection = (_, c) => c; doc = (a, ...p) => p.length ? p.join("/") : a + "/moi" + ++so; query = (q, w) => ({ q, w }); orderBy = limit = () => 0; where = (k, _, v) => ({ k, v });
      const ds = q => ({ docs: Object.entries(kho).filter(([k, d]) => k.startsWith(q.q + "/") && (!q.w || d[q.w.k] === q.w.v)).map(([k, d]) => ({ id: k.split("/")[1], data: () => d })) }), phat = () => nghe.forEach(([q, f]) => f(ds(q)));
      onSnapshot = (q, f) => { nghe.push([q, f]); setTimeout(() => f(ds(q)), 0); return () => {}; }; getDoc = async p => ({ exists: () => !!kho[p], data: () => kho[p] }); getDocsFromServer = async q => ds(q);
      setDoc = async (p, d, o) => { kho[p] = o && o.merge ? { ...kho[p], ...d } : d; phat(); }; deleteDoc = async p => { delete kho[p]; phat(); };
      user = { displayName: "Lê An" }; mail = gv ? "linh@x" : "an@x"; approved = !gv; isTeacher = gv; isAdmin = false; needVerify = false; myHv = gv ? null : { ten: "Lê An" }; myProgress = { bai: {}, baitap: {}, xem: {}, buoi: {} }; renderLocks("ok"); };` }));
  await page.goto("/#de-thi"); await page.waitForFunction(() => window.dat); await page.evaluate(([g, k]) => window.dat(g, k), [gv, kho]); await expect(page.locator(".dtn-wrap")).toBeVisible();
};
const DOT = { "thithu/a": { tieuDe: "Hình hoạ tháng 12", mon: "Hình hoạ", moTu: Date.parse("2026-12-27T01:30:00Z"), phut: 240, deBai: "Vẽ tượng bé trai", nguoi: "linh@x", suaBai: Date.parse("2026-12-30T12:00:00Z") } };
const tran = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test("tự luyện: vào phòng thi, tải lại trang đồng hồ vẫn chạy, hết giờ thì báo dừng bút", async ({ page }) => {
  await mo(page); await expect(page.locator("#tt-body")).toBeHidden();
  await page.locator('[data-dtn-truong="hau"]').click(); await page.locator('.dtn-dong', { hasText: "240 phút" }).first().click(); await page.getByRole("button", { name: "Vào phòng thi · 240 phút" }).click();
  const p = page.locator(".tt-hop"); await expect(p.locator(".tt-gio b")).toHaveText(/^(4:00:00|3:59:5\d)$/); await expect(p.locator(".dtn-to")).toBeVisible(); expect(await tran(page)).toBeLessThanOrEqual(1);
  await p.locator("[data-dong]").click(); await expect(page.locator(".tt-dang")).toContainText("Em đang thi"); await page.screenshot({ path: test.info().outputPath("dang.png") });
  await page.reload(); await page.waitForFunction(() => window.dat); await page.evaluate(() => window.dat(false, {})); await expect(page.locator(".tt-dang")).toContainText("3:59:");
  await page.clock.fastForward("02:05:00"); await page.locator(".tt-dang").click(); await expect(p.locator(".tt-gio p")).toHaveText("Đã qua nửa giờ thi."); await page.screenshot({ path: test.info().outputPath("phong.png") });
  await page.clock.fastForward("02:00:00"); await expect(p.locator(".tt-gio small")).toHaveText("Hết giờ"); await expect(p).toContainText("Dừng bút");
  await p.getByRole("button", { name: "Xong, cất đề này" }).click(); await expect(page.locator(".tt-hop")).toHaveCount(0); await expect(page.locator(".dtn-xong")).toHaveCount(1);
});
test("thi cùng lớp: phòng mở trước 15 phút, đúng giờ mới hiện đề, nộp ảnh, thấy điểm", async ({ page }) => {
  await mo(page, { kho: DOT }); const t = page.locator(".tt-the"); await expect(t).toContainText("Phòng mở lúc 08:15"); await expect(t.locator("button")).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath("sap.png") });
  await page.clock.fastForward("16:00"); await t.getByRole("button", { name: "Vào phòng thi" }).click(); const p = page.locator(".tt-hop"); await expect(p).toContainText("Phát đề sau"); await expect(p).not.toContainText("Vẽ tượng bé trai"); await page.screenshot({ path: test.info().outputPath("cho.png") });
  await page.clock.fastForward("14:30"); await expect(p).toContainText("Vẽ tượng bé trai"); await expect(p.locator(".tt-gio small")).toHaveText("Còn lại");
  await p.locator("input[type=file]").setInputFiles("assets/img/icon-512.png"); await expect(p.locator(".tt-anh img")).toHaveCount(1); await page.screenshot({ path: test.info().outputPath("nop.png") });
  await p.getByRole("button", { name: "Nộp bài này" }).click(); await expect(t).toContainText("Em đã nộp"); expect(await page.evaluate(() => Object.keys(kho["thithubai/a__an@x"]).sort())).toEqual(["anh", "batDau", "ghiChu", "mail", "nop", "ten", "thi"]);
});
test("giáo viên lên lịch bằng đề trong kho, chấm bài đã nộp", async ({ page }) => {
  await mo(page, { gv: true, kho: { ...DOT, "thithubai/a__an@x": { thi: "a", mail: "an@x", ten: "Lê An", batDau: 1, nop: Date.parse("2026-12-27T05:00:00Z"), anh: ["data:image/png;base64,iVBORw0KGgo="] } } });
  await page.getByRole("button", { name: "+ Lên lịch" }).click(); const h = page.locator(".hop"); const v = await h.locator("#tt-kho option").nth(3).getAttribute("value"); await h.locator("[name=deTim]").fill(v); await h.locator("[name=deTim]").dispatchEvent("change"); await expect(h.locator("[name=tieuDe]")).not.toHaveValue("");
  await expect(h.locator("[name=moTu]")).toHaveValue("2027-01-03T08:00"); await page.screenshot({ path: test.info().outputPath("form.png") }); expect(await tran(page)).toBeLessThanOrEqual(1); await h.getByRole("button", { name: "Lên lịch" }).click(); await expect(page.locator(".tt-the")).toHaveCount(2);
  const d = await page.evaluate(() => Object.values(kho).find(x => x.deMa)); expect([d.moTu, d.nguoi, d.tieuChi.length > 0, Number.isInteger(d.phut)]).toEqual([Date.parse("2027-01-03T01:00:00Z"), "linh@x", true, true]);
  await page.locator('[data-tt-bai="a"]').click(); await h.locator("[name=diem]").fill("7,5"); await h.locator("[name=nx]").fill("Dựng hình chắc"); await h.getByRole("button", { name: "Lưu điểm" }).click(); await expect(h.getByRole("button", { name: "Đã lưu" })).toBeVisible(); expect(await page.evaluate(() => kho["thithubai/a__an@x"].cham.diem)).toBe(7.5);
});
