// Gói Firebase miễn phí có hạn lượt đọc mỗi ngày: bảng lớn chỉ được tải khi mở đúng chỗ cần.
import { readFile } from "node:fs/promises"; import { test, expect } from "./khong-mang-that.mjs"; import { mo, cong } from "./gia-lap-van-hanh.mjs";
test("Vận hành: nhật ký, bàn giao, ca tháng cũ chỉ tải khi mở tới", async ({ page }) => {
  await mo(page, "ql", { hash: "#van-hanh", kho: { "nhatky/a": { col: "hocvien", ma: "an@x", loai: "sua", luc: 1, ai: "ql@x" }, "caday/cu": cong("2026-10-05", "toi", "Bình Phú", "linh", "Kiều Huyền Linh") } });
  const nghe = c => page.evaluate(x => daNghe.filter(q => q === x).length, c), tab = k => page.locator(`#vh-body [data-vh="${k}"]`);
  await expect(tab("cc")).toBeVisible(); expect(await nghe("nhatky")).toBe(0); expect(await nghe("bangiao")).toBe(0); const ca = await nghe("caday"); expect(ca).toBe(1);
  await page.locator('[data-x="cc-view"][data-id="luong"]').click(); await page.locator('[data-x="cc-thang"][data-id="-1"]').click(); await page.waitForTimeout(100); expect(await nghe("caday")).toBe(1);
  await page.locator('[data-x="cc-thang"][data-id="-1"]').click(); await expect.poll(() => nghe("caday")).toBe(2); await expect(page.locator("#vh-body")).toContainText("Kiều Huyền Linh");
  await page.locator('[data-x="cc-thang"][data-id="1"]').click(); await page.locator('[data-x="cc-thang"][data-id="-1"]').click(); await page.waitForTimeout(100); expect(await nghe("caday")).toBe(2);
  await tab("nk").dispatchEvent("click"); await expect(page.locator(".vh-nk")).toHaveCount(1); expect(await nghe("nhatky")).toBe(1); await tab("bg").dispatchEvent("click"); await expect.poll(() => nghe("bangiao")).toBe(1); await tab("nk").dispatchEvent("click"); expect(await nghe("nhatky")).toBe(1);
});
test("Giáo trình: quản lý đọc bản gói; mở trang hoặc sửa bài mới nghe cả bộ, và gói lại cho học viên", async ({ page }) => {
  const loi = []; page.on("pageerror", e => loi.push(e.message)); await page.route("https://**/*", r => r.abort());
  await page.route("**/assets/js/app.js?*", async r => r.fulfill({ contentType: "text/javascript", body: await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8") + `
    window.vao = async () => { const kho = window.kho = { "giaotrinh/_meta": { luc: 5, goi: 1 }, "giaotrinh/_goi0": { luc: 5, json: JSON.stringify([{ id: "b1", khoa: "Hình hoạ", ten: "Bài một", thutu: 1 }]) }, "giaotrinh/b1": { khoa: "Hình hoạ", ten: "Bài một", thutu: 1 } }, ng = []; window.daNghe = []; window.docBang = [];
      const ref = p => ({ path: p, id: p.split("/").at(-1), parent: { id: p.split("/").at(-2), parent: null } }), bang = c => ({ metadata: {}, docChanges: () => [1], docs: Object.keys(kho).filter(k => k.startsWith(c + "/")).map(k => ({ id: k.slice(c.length + 1), data: () => kho[k] })) }), mot = p => ({ id: p.split("/").at(-1), metadata: {}, exists: () => !!kho[p], data: () => kho[p] });
      const phat = () => ng.forEach(([q, f]) => f(typeof q === "string" ? bang(q) : mot(q.path))); let so = 0;
      db = {}; doc = (a, ...p) => ref(p.length ? p.join("/") : a + "/moi" + ++so); collection = (_, ...c) => c.join("/"); query = c => c; orderBy = where = limit = () => 0; deleteField = () => undefined;
      onSnapshot = (q, ...a) => { const f = a.find(x => typeof x === "function"), o = [q, f]; ng.push(o); daNghe.push(q.path || q); setTimeout(() => f(typeof q === "string" ? bang(q) : mot(q.path)), 0); return () => ng.splice(ng.indexOf(o), 1); };
      getDoc = async r => mot(r.path); getDocFromCache = async r => mot(r.path); getDocsFromServer = async c => { docBang.push(c); return bang(c); }; setDoc = async (r, d, o) => { kho[r.path] = o?.merge ? { ...kho[r.path], ...d } : d; phat(); }; deleteDoc = async r => { delete kho[r.path]; phat(); }; addDoc = async (c, d) => { const r = ref(c + "/moi" + ++so); kho[r.path] = d; phat(); return r; };
      writeBatch = () => { const v = []; return { set: (...x) => v.push(x), commit: async () => { for (const x of v) await setDoc(...x); } }; };
      bocNhatKy(); window.sua = (id, d) => setDoc(ref("giaotrinh/" + id), d, { merge: true }); window.bai = () => lessons.map(l => l.ten);
      await onUser({ email: ADMIN_EMAIL, emailVerified: true, displayName: "Bình", getIdToken: async () => "x" }); };` }));
  await page.goto("/#tong-quan"); await page.waitForFunction(() => window.vao); await page.evaluate(() => vao()); await expect.poll(() => page.evaluate(() => bai())).toEqual(["Bài một"]);
  const ngheGT = () => page.evaluate(() => daNghe.filter(q => q === "giaotrinh").length); expect(await ngheGT()).toBe(0); expect(await page.evaluate(() => docBang.filter(c => c === "giaotrinh").length)).toBe(0);
  await page.evaluate(() => sua("b1", { ten: "Bài đổi tên" })); await expect.poll(ngheGT).toBe(1); await expect.poll(() => page.evaluate(() => bai())).toEqual(["Bài đổi tên"]);
  await expect.poll(() => page.evaluate(() => kho["giaotrinh/_goi0"].json), { timeout: 6000 }).toContain("Bài đổi tên"); const luc = await page.evaluate(() => kho["giaotrinh/_meta"].luc); await page.waitForTimeout(2500); expect(await page.evaluate(() => kho["giaotrinh/_meta"].luc)).toBe(luc);
  await page.evaluate(() => { location.hash = "#giao-trinh"; }); await page.waitForTimeout(200); expect(await ngheGT()).toBe(1); expect(loi).toEqual([]);
});
test("Yêu cầu sửa giờ của tháng cũ còn chờ duyệt: tự tải ca tháng đó, hiện đủ thông tin, duyệt được", async ({ page }) => {
  await mo(page, "ql", { hash: "#van-hanh", kho: { "caday/cu": { ...cong("2026-10-25", "toi", "Bình Phú", "linh", "Kiều Huyền Linh"), vao: Date.parse("2026-10-25T18:20:00+07:00") }, "suacong/s": { ca: "cu", ngay: "2026-10-25", tu: "linh@x", tuTen: "Kiều Huyền Linh", vao: "18:00", ra: "", lyDo: "quên bấm", trangThai: "cho", luc: 1 } } });
  await expect.poll(() => page.evaluate(() => daNghe.filter(q => q === "caday").length)).toBe(2); const o = page.locator(".cc-sua"); await expect(o).toContainText("Đang ghi: vào 18:20"); await o.getByRole("button", { name: "Duyệt", exact: true }).click(); await expect.poll(() => page.evaluate(() => kho["suacong/s"].trangThai)).not.toBe("cho");
});
