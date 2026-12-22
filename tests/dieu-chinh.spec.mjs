import { test, expect } from "./khong-mang-that.mjs";
import { readFile } from "node:fs/promises";
async function mo(page, hash) {
  const loi = []; page.on("pageerror", e => loi.push(e.message));
  await page.route("https://**/*", r => r.abort());
  await page.addInitScript(() => localStorage.setItem("lvkv-phien", JSON.stringify({ mail: "fixture@example.com", ten: "Thử", approved: true, hv: { ten: "Thử", namSinh: 2011 } })));
  await page.route("**/assets/js/app.js?*", async r => { const s = await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8");
    await r.fulfill({ contentType: "text/javascript", body: s + `
      const cach = n => new Date(Date.now() + 7 * 36e5 - n * 864e5).toISOString().slice(0, 10);
      const fb = (luc, dat, hinh = true) => ({ luc, trangThai: dat ? "dat" : "lamlai", tieuChi: { hinh, sacdo: true, tongthe: true } });
      window.dcGia = () => { window.dcGhi = []; db = {}; doc = (d, ...p) => p.join("/"); setDoc = async (p, d) => { dcGhi.push([p, d]); }; writeBatch = () => ({ set: (p, d) => dcGhi.push([p, d]), commit: async () => {} });
        homework = ["Khối hộp", "Khối cầu", "Ấm và quả"].map((ten, i) => ({ id: "b" + i, ten, loai: "nha", han: "2099-01-01" })); };
      window.dcHv = (n, o = {}) => { dcGia(); user ||= { displayName: "Thử" }; mail ||= "fixture@example.com"; approved = true; isTeacher = false; myHv = { ten: "Nguyễn Văn Thử", coso: "Bình Phú" }; myDiemdanh = {}; myFeedback = o.fb === "sai" ? { b0: fb(3, true), b1: fb(2, false, false), b2: fb(1, false, false) } : {};
        myProgress = { ...myProgress, bai: {}, baitap: {}, hoiDi: {}, lichEm: [], veNgay: { [cach(n)]: true }, soLoi: {} }; Object.keys(troLyDaTai).forEach(k => troLyDaTai[k] = o.chuaTai ? false : true); renderTiles(); capNhatNhac(); };
      window.dcNghi = ql => { dcGv(); isAdmin = ql; getDoc = async p => ({ data: () => (dcGhi.filter(x => x[0] === p).at(-1) || [])[1] }); document.querySelectorAll("#v-diem-danh, #dd-body").forEach(e => { e.hidden = false; }); renderAttend(); };
      window.dcGv = () => { dcGia(); isTeacher = true; mail = "gv@x"; teachers = []; feedbackAll = { "bi@x": { b0: fb(3, true), b1: fb(2, true), b2: fb(1, true) } }; diemdanhAll = { "an@x": { [cach(20) + "_toi"]: "co" } };
        roster = [{ id: "an@x", ten: "Lê An", coso: "Bình Phú" }, { id: "bi@x", ten: "Trần Bình", coso: "Kim Quan" }, { id: "cu@x", ten: "Vũ Cúc", coso: "Kim Quan" }]; progressAll = { "bi@x": { veNgay: { [cach(1)]: true } } };
        ["attendance", "progress", "feedback"].forEach(k => staffReady.add(k)); renderHomework(); };` }); });
  await page.goto(hash); await page.waitForFunction(() => window.dcHv); return loi;
}
test("học viên: gợi ý bài theo lỗi, nhắc mốc nghỉ một lần, đang tải thì không nhắc", async ({ page }) => {
  const loi = await mo(page, "/#tong-quan"), the = page.locator("#hn-the");
  await page.evaluate(() => dcHv(1, { fb: "sai" })); await expect(the.locator(".dc-the")).toContainText("Tập thêm dựng hình"); await expect(the.locator(".dc-meo")).toContainText("Mẹo hôm nay");
  await the.screenshot({ path: test.info().outputPath("goi-y.png") });
  await page.evaluate(() => { document.getElementById("toast")?.remove(); dcHv(8, { chuaTai: true }); }); await expect(the.locator(".dc-the")).toHaveCount(0);
  await page.waitForTimeout(4500); expect(await page.evaluate(() => document.getElementById("toast")?.textContent || "")).not.toContain("chưa thấy bài của em");
  await page.evaluate(() => dcHv(8)); await expect(the.locator(".dc-the")).toContainText("Làm 1 bài ngắn trước");
  await expect(page.locator("#toast")).toContainText("8 ngày rồi chưa thấy bài của em", { timeout: 6000 });
  await page.evaluate(() => { document.getElementById("toast").remove(); dcHv(8); }); await page.waitForTimeout(4500); await expect(page.locator("#toast")).toHaveCount(0);   // không bật lại, cũng không bật thêm lời nhắn khác
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); expect(loi).toEqual([]);
});
test("giáo viên: tab Theo sát có bạn vắng 14 ngày, gợi ý bài, soạn và gửi tin", async ({ page }) => {
  const loi = await mo(page, "/#bai-tap"), kb = page.locator("#kiem-bai"); await page.evaluate(() => dcGv());
  await expect(kb.locator('[data-kb-tab="sat"] span')).toHaveText("1"); await kb.locator('[data-kb-tab="sat"]').click();
  await expect(kb.locator(".kb-bai").first()).toContainText("Lê An"); await expect(kb.locator(".kb-bai").first()).toContainText("20 ngày"); await expect(kb.locator(".kb-bai").nth(1)).toContainText("Làm bài khó hơn"); await expect(kb).toContainText("1 bạn chưa có dữ liệu");
  await kb.locator('[data-kb-mo="sat|an@x"]').click(); await expect(kb.locator("textarea")).toHaveValue(/^An ơi/); await kb.screenshot({ path: test.info().outputPath("sat.png") });
  await kb.locator("[data-kb-guitin]").click(); await expect(kb.locator('[data-kb-mo="sat|an@x"]')).toHaveText("Đã nhắn ✓");
  expect(await page.evaluate(() => dcGhi.at(-1)[0])).toMatch(/^traodoi\/an@x\/tin\//); expect(loi).toEqual([]);
});
test("quản lý đánh dấu ngày lớp nghỉ ở Điểm danh rồi bỏ; giáo viên thường không thấy nút", async ({ page }) => {
  const loi = await mo(page, "/#diem-danh");
  await page.evaluate(() => dcNghi(true)); await page.locator("#dd-nghi").click(); await expect(page.locator("#dd-phan")).toContainText("lớp nghỉ");
  expect(await page.evaluate(() => dcGhi.at(-1)[0])).toBe("giaotrinh/_nghi"); expect(await page.evaluate(() => dcGhi.at(-1)[1].ngay.length)).toBe(1);
  await page.locator("#dd-nghi").click(); await expect(page.locator("#dd-phan")).not.toContainText("lớp nghỉ"); expect(await page.evaluate(() => dcGhi.at(-1)[1].ngay.length)).toBe(0);
  await page.evaluate(() => dcNghi(false)); await expect(page.locator("#dd-nghi")).toHaveCount(0); expect(loi).toEqual([]);
});
