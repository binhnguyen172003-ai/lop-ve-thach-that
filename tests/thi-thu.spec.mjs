// Thi thử: theo trường (bốc đề, bấm giờ, nộp Drive), tự chọn đề, và đợt thi của lớp mở phòng trước 15 phút, đúng giờ mới hiện đề. Dữ liệu giả, giờ giả.
import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
test.use({ serviceWorkers: "block" });
const mo = async (page, { gv = false, luc = "2026-12-27T01:00:00Z", kho = {} } = {}) => {
  await page.clock.install({ time: new Date(luc) }); await page.route("https://**/*", r => r.abort());
  await page.route("https://script.google.com/**", async r => { const d = JSON.parse(r.request().postData()); (page.guiDrive ||= []).push(d); return r.fulfill({ contentType: "application/json", body: JSON.stringify(page.driveHong ? { ok: false, loi: "Drive đang bận" } : { ok: true, thuMuc: "https://drive.google.com/drive/folders/abc123" }) }); });
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.kho = {}; window.dat = (gv, k) => { Object.assign(kho, k); const nghe = []; let so = 0; db = {}; collection = (_, c) => c; doc = (a, ...p) => p.length ? p.join("/") : a + "/moi" + ++so; query = (q, w) => ({ q, w }); orderBy = limit = () => 0; where = (k, _, v) => ({ k, v });
      const ds = q => ({ docs: Object.entries(kho).filter(([k, d]) => k.startsWith(q.q + "/") && (!q.w || d[q.w.k] === q.w.v)).map(([k, d]) => ({ id: k.split("/")[1], data: () => d })) }), phat = () => nghe.forEach(([q, f]) => f(ds(q)));
      onSnapshot = (q, f) => { nghe.push([q, f]); setTimeout(() => f(ds(q)), 0); return () => {}; }; getDoc = async p => ({ exists: () => !!kho[p], data: () => kho[p] }); getDocsFromServer = async q => ds(q);
      setDoc = async (p, d, o) => { kho[p] = o && o.merge ? gop(kho[p] || {}, d) : d; phat(); }; const gop = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = v && typeof v === "object" && !Array.isArray(v) ? gop(o[k] || {}, v) : v; return o; }; deleteDoc = async p => { delete kho[p]; phat(); };
      user = { displayName: "Lê An", getIdToken: async () => "t" }; roster = [{ id: "an@x", ten: "Lê An" }]; progressAll = { "an@x": kho["tiendo/an@x"] || {} }; feedbackAll = {}; mail = gv ? "linh@x" : "an@x"; approved = !gv; isTeacher = gv; isAdmin = false; needVerify = false; myHv = gv ? null : { ten: "Lê An" }; myProgress = { bai: {}, baitap: {}, xem: {}, buoi: {} }; renderLocks("ok"); };` }));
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
  await p.getByRole("button", { name: "Không nộp" }).click(); await expect(page.locator(".tt-hop")).toHaveCount(0); await expect(page.locator(".dtn-xong")).toHaveCount(1);
});
test("thi cùng lớp: phòng mở trước 15 phút, đúng giờ mới hiện đề, nộp ảnh vào Drive", async ({ page }) => {
  await mo(page, { kho: DOT }); const t = page.locator(".tt-the"); await expect(t).toContainText("Phòng mở lúc 08:15"); await expect(t.locator("button")).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath("sap.png") });
  await page.clock.fastForward("16:00"); await t.getByRole("button", { name: "Vào phòng thi" }).click(); const p = page.locator(".tt-hop"); await expect(p).toContainText("Phát đề sau"); await expect(p).not.toContainText("Vẽ tượng bé trai"); await page.screenshot({ path: test.info().outputPath("cho.png") });
  await page.clock.fastForward("14:30"); await expect(p).toContainText("Vẽ tượng bé trai"); await expect(p.locator(".tt-gio small")).toHaveText("Còn lại");
  await p.locator("input[type=file]").setInputFiles("assets/img/icon-512.png"); await expect(p.locator(".tt-anh img")).toHaveCount(1); await page.screenshot({ path: test.info().outputPath("nop.png") });
  await p.getByRole("button", { name: "Nộp bài này" }).click(); await expect(t).toContainText("Em đã nộp"); expect(page.guiDrive[0]).toMatchObject({ hid: "buoi-thi-lop-a-lop", ten: "Thi thử - Hình hoạ tháng 12", mon: "Hình hoạ" });
});
test("theo trường: đúng thể thức, web bốc đề, gửi Drive hỏng thì gửi lại được", async ({ page }) => {
  await mo(page); await page.locator('[data-dtn-truong="sis"]').click(); await page.locator('[data-dtn-khoi="H"]').click(); const m = page.locator(".tt-mon"); await expect(m).toContainText("Hình hoạ90 phút · A3"); await expect(m).toContainText("Bố cục màu150 phút · A3");
  await page.locator("[data-dtn-doi]").click(); await page.locator('[data-dtn-truong="huce"]').click(); await page.locator('[data-dtn-khoi="V"]').click(); await page.locator(".tt-truong").scrollIntoViewIfNeeded(); await page.screenshot({ path: test.info().outputPath("truong.png") }); expect(await tran(page)).toBeLessThanOrEqual(1);
  await page.locator('[data-dtn-boc="kh"]').click(); await page.screenshot({ path: test.info().outputPath("luat.png") }); await page.getByRole("button", { name: "Bốc đề và bắt đầu" }).click();
  const p = page.locator(".tt-hop"); await expect(p.locator(".tt-gio b")).toHaveText(/^(4:00:00|3:59:5\d)$/); await expect(p.locator(".dtn-to")).toContainText("Bài 1 (120 phút):"); await expect(p.locator(".tt-gio p")).toHaveText(/^Bài 1, còn 1(19|20) phút$/); await expect(p.locator(".dtn-to")).toContainText("Bài 2 (120 phút):");
  await page.clock.fastForward("03:00:00"); await expect(p.locator(".tt-gio p")).toContainText("Sang bài 2"); page.driveHong = true; await p.locator("input[type=file]").setInputFiles("assets/img/icon-512.png"); await p.getByRole("button", { name: "Nộp bài này" }).click(); await expect(p).toContainText("Ảnh vẫn giữ ở đây"); await page.clock.fastForward("01:01:00"); await expect(p.locator(".tt-gio small")).toHaveText("Hết giờ"); await expect(p.locator(".tt-anh img")).toHaveCount(1);
  page.driveHong = false; await p.getByRole("button", { name: "Gửi lại" }).click(); await expect(p).toHaveCount(0); await expect(page.locator(".tt-hs")).toContainText("Xây dựng Hà Nội"); await expect(page.locator(".tt-hs")).toContainText("Chờ chữa"); await page.evaluate(() => scrollTo(0, 0)); await page.screenshot({ path: test.info().outputPath("da-nop.png") });
  const g = page.guiDrive; expect(g[0].lan).toBe(g[1].lan); expect(g[1].hid).toMatch(/^buoi-thi-huce-kh-[\w-]+-lop$/); expect(g[1].ten).toContain("Thi thử Xây dựng Hà Nội"); expect(await page.evaluate(() => localStorage.getItem("tt-phong"))).toBeNull();
});
test("mọi trường: có đề là vào thi được, không môn nào thiếu giờ", async ({ page }) => {
  await mo(page); const thieu = await page.evaluate(async () => { const { TRUONG_DE } = await import("/data/de-thi-nam.js"), r = []; for (const t of TRUONG_DE) { document.querySelector(`[data-dtn-truong="${t.ma}"]`).click(); for (const k of [...document.querySelectorAll("[data-dtn-khoi]")].map(b => b.dataset.dtnKhoi).concat("")) { if (k) document.querySelector(`[data-dtn-khoi="${k}"]`).click(); const b = [...document.querySelectorAll("[data-dtn-boc]")]; if (!b.length) r.push(t.ten + " không có môn"); b.filter(x => x.textContent.includes("Chọn giờ")).forEach(x => r.push(t.ten + " " + x.textContent)); } } return [...new Set(r)]; });
  expect(thieu).toEqual([]);
});
test("giáo viên lên lịch bằng đề trong kho, thấy bài đã nộp, ghi điểm", async ({ page }) => {
  const ma = "buoi-thi-hau-mau-abc-lop"; await mo(page, { gv: true, kho: { ...DOT, "tiendo/an@x": { baitap: { [ma]: Date.parse("2026-12-27T00:00:00Z") }, driveBai: { [ma]: "https://drive.google.com/drive/folders/abc123" }, thi: { [ma]: { ten: "Tết trung thu", truong: "Kiến trúc Hà Nội", mon: "Bố cục màu", phut: 200, tong: 240 } } } } });
  await page.getByRole("button", { name: "+ Lên lịch" }).click(); const h = page.locator(".hop"); const v = await h.locator("#tt-kho option").nth(3).getAttribute("value"); await h.locator("[name=deTim]").fill(v); await h.locator("[name=deTim]").dispatchEvent("change"); await expect(h.locator("[name=tieuDe]")).not.toHaveValue("");
  await expect(h.locator("[name=moTu]")).toHaveValue("2027-01-03T08:00"); await page.screenshot({ path: test.info().outputPath("form.png") }); expect(await tran(page)).toBeLessThanOrEqual(1); await h.getByRole("button", { name: "Lên lịch" }).click(); await expect(page.locator(".tt-the")).toHaveCount(2);
  const d = await page.evaluate(() => Object.values(kho).find(x => x.deMa)); expect([d.moTu, d.nguoi, d.tieuChi.length > 0, Number.isInteger(d.phut)]).toEqual([Date.parse("2027-01-03T01:00:00Z"), "linh@x", true, true]);
  await page.locator(".tt-hs summary").click(); await expect(page.locator(".tt-hs")).toContainText("Lê An · Tết trung thu"); await expect(page.locator(".tt-hs [data-chua]")).toBeVisible(); await page.locator("[data-tt-diem]").fill("7,5"); await page.locator("[data-tt-diem]").blur(); await expect.poll(() => page.evaluate(m => kho["nhanxet/an@x"]?.[m]?.diem, ma)).toBe(7.5); await page.screenshot({ path: test.info().outputPath("gv.png") });
});
