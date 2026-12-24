// Đặt hoạ cụ: học viên đặt trước, quản lý thấy danh sách gộp; web nhắc trước ngày mua. Dữ liệu giả, giờ giả: thứ Năm 24/12/2026.
import { test, expect } from "./khong-mang-that.mjs"; import { readFile } from "node:fs/promises";
test.use({ serviceWorkers: "block" });
const mo = async (page, vai, hash = "#tong-quan", luc = "2026-12-24T03:00:00Z") => {
  await page.clock.install({ time: new Date(luc) }); await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.kho = {}; window.ghi = []; const gop = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = v && typeof v === "object" && !Array.isArray(v) ? gop(o[k] || {}, v) : v; return o; };
    window.dat = async vai => { if (vai === "an") kho["giaotrinh/_hoacu"] = { tinCK: "Ngân hàng A, số 000" }; db = {}; doc = (_, ...p) => p.join("/"); collection = (_, c) => c; query = c => c; orderBy = where = limit = () => 0; deleteField = () => null; onSnapshot = () => () => {}; getDoc = async p => ({ exists: () => !!kho[p], data: () => kho[p] });
      setDoc = async (p, d, o) => { ghi.push([p, d]); kho[p] = o && o.merge ? gop(kho[p] || {}, d) : d; }; user = { displayName: "Bình", email: vai + "@x" }; mail = vai + "@x"; approved = true; isTeacher = isAdmin = vai === "ql"; needVerify = false; myHv = { ten: "Lê An", coso: "Bình Phú", chuongTrinh: "Luyện thi Khối H" };
      myProgress = { bai: {}, baitap: {}, xem: {}, buoi: {}, hoaCu: {} }; roster = [{ id: "an@x", ten: "Lê An", coso: "Bình Phú" }, { id: "bi@x", ten: "Trần Bình", coso: "Kim Quan" }, { id: "chi@x", ten: "Đỗ Chi", coso: "Bình Phú" }]; diemdanhAll = {}; feedbackAll = {}; teachers = []; requests = [];
      const d = { mon: [{ ten: "Tẩy", gia: 8000, sl: 2 }, { ten: "Cọ", gia: 15000, sl: 1 }], ghi: "cọ số 8", luc: 1, ck: 5 }; progressAll = { "an@x": { hoaCu: { "2026-12-26": d } }, "bi@x": { hoaCu: { "2026-12-26": { ...d, ck: 0, ghi: "" } } } };
      ["roster","attendance","progress","feedback"].forEach(k => { staffReady.add(k); staffSynced.add(k); }); window.__rosterReady = true; hcCua = "";
      renderLocks("ok"); renderAccNav(); renderTiles(); const m = await taiVanHanh(); m.batDau({ db, fs: { collection, doc, getDoc, setDoc, deleteDoc, writeBatch, query, orderBy, where, limit, onSnapshot, deleteField }, themHuy: () => {}, mail, fastData: null, ten: "Bình", isAdmin, isTeacher, toast, moHop, nenAnh, homNay: todayVN, giaoVien: () => [], hocVien: () => roster, gvToi: () => null, taiCSV, ddCa, soBaoCao, canXuLy, doiCa: renderAttend, apTKB, moHoaCu: moHoaCuQL }); capNhatNhac(); };` }));
  await page.goto("/" + hash); await page.waitForFunction(() => window.dat); await page.evaluate(v => window.dat(v), vai); };

test("học viên: thấy ngày mua và hạn, chọn món, gửi, báo chuyển khoản, sửa, huỷ", async ({ page }, info) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await mo(page, "an"); const the = page.locator(".dash-hc");
  await expect(the).toContainText("Lớp mua thứ Bảy 26/12. Cần gì đặt trước 21h thứ Sáu 25/12."); await the.getByRole("button", { name: "Xem danh sách, đặt" }).click();
  const hop = page.locator(".hop"); await expect(hop.locator(".hc-h")).toHaveText("Hay dùng cho Khối H"); await expect(hop.locator("#hc-gui")).toBeDisabled();
  await hop.locator('[data-hc-mon="Tẩy"][data-n="1"]').click(); await hop.locator('[data-hc-mon="Tẩy"][data-n="1"]').click(); await hop.locator('[data-hc-mon="Cọ"][data-n="1"]').click(); await hop.locator("#hc-ghi").fill("cọ số 8"); await expect(hop.locator("#hc-tong")).toHaveText("3 món · 31.000đ");
  await page.waitForTimeout(400); await page.screenshot({ path: info.outputPath("chon.png") }); expect(await page.evaluate(() => document.querySelector(".hop").scrollWidth <= document.querySelector(".hop").clientWidth + 1)).toBe(true);
  await hop.locator("#hc-gui").click(); await expect(page.locator(".hop-ov")).toHaveCount(0); await page.waitForTimeout(450); await expect(page.locator(".hop-ov")).toHaveCount(0); await expect(the).toContainText("3 món · 31.000đ");
  const don = await page.evaluate(() => kho["tiendo/an@x"].hoaCu["2026-12-26"]); expect(don.mon).toEqual([{ ten: "Tẩy", gia: 8000, sl: 2 }, { ten: "Cọ", gia: 15000, sl: 1 }]); expect(don.ghi).toBe("cọ số 8");
  await the.locator("[data-hc-ck]").click(); await expect(the).toContainText("Đã báo chuyển khoản"); await the.screenshot({ path: info.outputPath("the.png") });
  await the.locator("[data-hc-mo]").click(); await hop.locator('[data-hc-mon="Cọ"][data-n="-1"]').click(); await hop.locator("#hc-gui").click(); await expect(page.locator(".hop-ov")).toHaveCount(0); await page.waitForTimeout(450); await expect(the).toContainText("2 món · 16.000đ"); await expect(the.locator("[data-hc-ck]")).toBeVisible();   // đổi tiền thì báo chuyển khoản lại
  await the.locator("[data-hc-huy]").click(); await the.locator("[data-hc-huy]").click(); await expect(the).toContainText("Cần gì đặt trước"); expect(loi).toEqual([]);
});
test("link trong thư nhắc mở thẳng hộp đặt; web có nhắc trước ngày mua", async ({ page }) => {
  await mo(page, "an", "#hoa-cu"); await expect(page.locator(".hop .hc-cuoi")).toBeVisible(); await expect(page).toHaveURL(/#tong-quan$/);
  await expect.poll(() => page.evaluate(() => document.querySelector("#tl-nhac-ds")?.textContent || "")).toContain("Thứ Bảy 26/12 lớp mua hoạ cụ");
});
test("quản lý: danh sách cần mua gộp sẵn, đánh dấu tiền và giao, đặt hộ, đổi ngày mua, sửa giá, bật Gmail", async ({ page }, info) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await mo(page, "ql", "#hoa-cu"); await expect(page).toHaveURL(/#van-hanh$/);
  const b = page.locator("#hoa-cu-body"); await expect(b.locator(".hc-tt")).toContainText("2 em đặt, tạm tính 62.000đ, 1 em đã trả"); await expect(b.locator(".hc-mua li").first()).toContainText("Cọ"); await expect(b.locator(".hc-mua li").nth(1)).toContainText("× 4");
  await page.screenshot({ path: info.outputPath("ql.png"), fullPage: true });
  await b.locator("#hc-tra").check(); await expect(b.locator(".hc-mua li").nth(1)).toContainText("× 2"); await b.locator('[data-hc-thu="bi@x"]').click(); await expect(b.locator('[data-hc-thu="bi@x"]')).toHaveText("✓ Đã nhận tiền"); await expect(b.locator(".hc-mua li").nth(1)).toContainText("× 4");
  await b.locator("#hc-ho").click(); const hop = page.locator(".hop"); await hop.locator("summary", { hasText: "Màu" }).click(); await hop.locator('[data-hc-mon="Cọ"][data-n="1"]').click();
  await hop.locator("#hc-ai").fill("Đỗ Chi"); await hop.locator("#hc-gui").click(); await expect(page.locator(".hop-ov")).toHaveCount(0); await page.waitForTimeout(450); await expect(b.locator(".hc-em")).toContainText("Đỗ Chi"); await expect(b.locator(".hc-em")).toContainText("anh đặt hộ");
  await b.locator("summary", { hasText: "Ngày mua" }).click(); await expect(b.locator(".hc-thu")).toContainText("Thứ Bảy 26/12 và sáng thứ Hai 28/12"); await b.locator('[data-hc-ngay="1"]').uncheck(); await expect(b.locator(".hc-thu")).not.toContainText("thứ Hai"); await b.locator("#hc-mail").check(); await b.locator("#hc-tinck").fill("Ngân hàng A, số 000, nội dung hoạ cụ"); await b.locator("#hc-tinck").blur(); await expect.poll(() => page.evaluate(() => kho["giaotrinh/_hoacu"].tinCK)).toContain("Ngân hàng A");
  await expect.poll(() => page.evaluate(() => { const c = kho["giaotrinh/_hoacu"]; return c && [c.nhac, c.ngayMua.join(), c.ds.length > 40]; })).toEqual([true, "6", true]); await page.screenshot({ path: info.outputPath("nhac.png"), fullPage: true });
  await b.locator("summary", { hasText: "Danh sách và giá" }).click(); const o = b.locator(".hc-sua li").first(); await o.locator("[data-g]").fill("13000"); await b.locator("#hc-luu").click(); await expect.poll(() => page.evaluate(() => kho["giaotrinh/_hoacu"].ds[0].gia)).toBe(13000);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); expect(loi).toEqual([]);
});
test("học viên báo đợt này không cần: hết nhắc, vẫn đặt lại được", async ({ page }, info) => {
  await mo(page, "an"); const the = page.locator(".dash-hc"), nhac = () => page.evaluate(() => document.querySelector("#tl-nhac-ds")?.textContent || ""); await expect.poll(nhac).toContain("lớp mua hoạ cụ");
  await the.screenshot({ path: info.outputPath("khong.png") }); await the.getByRole("button", { name: "Đợt này em không cần" }).click(); await expect(the.locator("[data-hc-khong]")).toHaveCount(0); await expect.poll(nhac).not.toContain("lớp mua hoạ cụ"); expect(await page.evaluate(() => !!kho["tiendo/an@x"].hoaCu["2026-12-26"].khong)).toBe(true);
  await the.locator("[data-hc-mo]").click(); await page.locator('.hop [data-hc-mon="Tẩy"][data-n="1"]').click(); await page.locator("#hc-gui").click(); await expect(the).toContainText("1 món · 8.000đ"); expect(await page.evaluate(() => kho["tiendo/an@x"].hoaCu["2026-12-26"].khong)).toBe(0);
});
test("quản lý mở Chủ nhật: thấy ngay đơn thứ Bảy chưa giao; sang thứ Hai tích gộp là mua một lần; lưu cài đặt không ghi đè bản mới hơn", async ({ page }, info) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await mo(page, "ql", "#hoa-cu", "2026-12-27T03:00:00Z"); const b = page.locator("#hoa-cu-body");
  await expect(b.locator('.hc-dot [aria-pressed="true"]')).toContainText("Thứ Bảy 26/12"); await expect(b.locator(".hc-tt")).toContainText("2 em đặt"); await b.locator('[data-hc-giao="an@x"]').click(); await expect(b.locator('[data-hc-giao="an@x"]')).toHaveText("✓ Đã giao");
  await b.locator('[data-hc-dot="2026-12-28"]').click(); await expect(b.locator(".hc-tt")).toContainText("Chưa có em nào đặt"); await b.locator("#hc-gop").check(); await expect(b.locator(".hc-em")).toContainText("Trần Bình"); await b.screenshot({ path: info.outputPath("gop.png") }); await expect(b.locator(".hc-em")).not.toContainText("Lê An");
  await b.locator('[data-hc-giao="bi@x"]').click(); await expect.poll(() => page.evaluate(() => Object.keys(kho["kho/_dat"].d).join())).toBe("2026-12-26"); await expect(b.locator(".hc-em")).toHaveCount(0);
  await page.evaluate(() => { const { ds } = kho["giaotrinh/_hoacu"] || { ds: __hoaCu.ds() }; kho["giaotrinh/_hoacu"] = { goc: ds, ds: ds.map(m => m.ma === "tay" ? { ...m, gia: 9000 } : m), ngayMua: [6], nhac: true, tinCK: "", luc: 1 }; });
  await b.locator("summary", { hasText: "Ngày mua" }).click(); await b.locator("#hc-tinck").fill("Ngân hàng B"); await b.locator("#hc-tinck").blur(); await expect.poll(() => page.evaluate(() => { const c = kho["giaotrinh/_hoacu"]; return [c.tinCK, c.nhac, c.ngayMua.join(), c.ds.length > 40, c.ds.find(m => m.ma === "tay").gia, c.goc.length > 40]; })).toEqual(["Ngân hàng B", true, "6", true, 9000, true]); expect(loi).toEqual([]);
});
