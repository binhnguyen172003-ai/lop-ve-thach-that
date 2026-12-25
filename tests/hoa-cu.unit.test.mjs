import test from "node:test";
import assert from "node:assert/strict";
import { buocDon, cacDot, conNhan, dauDot, giaDung, gopDS, gopDon, tienNhap, tinBaoGia, viecHoaCu, loiNhacHoaCu, taoDatHoaCu, tenHan, tenNgay, tongDon } from "../assets/js/hoa-cu.js";
const don = (mon, them) => ({ mon: mon.map(([ten, sl, gia]) => ({ ten, sl, gia })), luc: 1, ck: 0, ...them });
test("ngày mua và hạn đặt: thứ Bảy, sáng thứ Hai; quá 21h hôm trước thì sang đợt sau", () => {
  assert.deepEqual(cacDot("2026-12-23", 600).slice(0, 3), ["2026-12-26", "2026-12-28", "2027-01-02"]);
  assert.equal(cacDot("2026-12-25", 20 * 60 + 59)[0], "2026-12-26"); assert.equal(cacDot("2026-12-25", 21 * 60)[0], "2026-12-28"); assert.equal(cacDot("2026-12-26", 480)[0], "2026-12-28");
  assert.equal(cacDot("2026-12-25", 21 * 60, [6])[0], "2027-01-02"); assert.equal(tenNgay("2026-12-26"), "thứ Bảy 26/12"); assert.equal(tenNgay("2026-12-28"), "sáng thứ Hai 28/12"); assert.equal(tenHan("2026-12-26"), "21h thứ Sáu 25/12");
  assert.equal(conNhan("2026-12-26", "2026-12-26", 0), false);
});
test("gộp đơn: cộng số lượng theo món, kèm đơn đặt hộ, lọc em đã trả, bỏ đơn đã huỷ", () => {
  const em = [{ id: "b@x", ten: "Bình", coso: "Kim Quan", hoaCu: { "2026-12-26": don([["Tẩy", 2, 8000], ["Cọ", 1, 15000]], { ck: 5 }) } }, { id: "a@x", ten: "An", hoaCu: { "2026-12-26": don([["Tẩy", 1, 8000]]), "2026-12-28": don([["Hồ", 1, 5000]]) } }, { id: "c@x", ten: "Chi", hoaCu: { "2026-12-26": don([]) } }, { id: "d@x", ten: "Dũng" }];
  const dat = { d: { "2026-12-26": { "a@x": { thu: 9 }, "ho:t1": { giao: 3 } } }, tay: { "2026-12-26": { t1: { ten: "Yến", ...don([["Cọ", 2, 15000]]) } } } };
  const g = gopDon(em, dat, "2026-12-26"); assert.deepEqual(g.don.map(d => [d.ten, d.tong, !!d.thu, !!d.giao]), [["An", 8000, true, false], ["Bình", 31000, false, false], ["Yến", 30000, false, true]]);
  assert.deepEqual(g.mon.map(m => [m.ten, m.sl, m.tien, m.ai]), [["Cọ", 3, 45000, ["Bình", "Yến ×2"]], ["Tẩy", 3, 24000, ["An", "Bình ×2"]]]); assert.equal(g.tong, 69000); assert.equal(g.daTra, 2);
  assert.deepEqual(gopDon(em, dat, "2026-12-26", true).mon.map(m => [m.ten, m.sl]), [["Cọ", 1], ["Tẩy", 3]]); assert.equal(gopDon(em, {}, "2027-01-02").don.length, 0); assert.equal(tongDon(null), 0);
});
test("nhắc trên web: từ 4 ngày trước ngày mua, mỗi tuần một đợt; đặt rồi thì chờ giá, có giá mới nhắc chuyển khoản, xong thì thôi", () => {
  let hom = "2026-12-21", phut = 600, bg, cua = {}, ngay = [6], ck = "MB 123"; const m = taoDatHoaCu({ tinCK: () => ck, ds: () => [], ngayMua: () => ngay, hom: () => hom, phut: () => phut, don: () => cua, bg: () => bg, khoi: () => "" });
  assert.equal(m.nhac(), null); ngay = [6, 1]; hom = "2026-12-26"; assert.equal(m.nhac(), null); ngay = [1]; assert.match(m.nhac().tieuDe, /^Sáng thứ Hai 28\/12/); ngay = [6]; hom = "2026-12-22"; assert.match(m.nhac().tieuDe, /^Thứ Bảy 26\/12 lớp mua hoạ cụ/); cua = { "2026-12-26": don([["Tẩy", 1, 8000]]) }; assert.equal(m.nhac(), null); assert.match(m.the(), /Chờ anh báo giá/); assert.doesNotMatch(m.the(), /Em đã chuyển khoản/);
  bg = { "2026-12-26": { mon: [{ ten: "Tẩy", sl: 1, gia: 9000 }], luc: 5 } }; assert.match(m.nhac().tieuDe, /báo giá hoạ cụ: 9\.000đ/); assert.match(m.nhac().nd, /trước 21h thứ Sáu/);
  ck = ""; assert.equal(m.nhac(), null); assert.doesNotMatch(m.the(), /Em đã chuyển khoản/); ck = "MB 123"; assert.match(m.the(), /Em đã chuyển khoản/);   // chưa có thông tin chuyển khoản thì không đòi
  cua["2026-12-26"].ck = 9; assert.equal(m.nhac(), null); assert.match(m.the(), /Đã báo chuyển khoản/); assert.match(m.the(), /Sửa đơn/); hom = "2026-12-25"; phut = 1270; assert.doesNotMatch(m.the(), /Sửa đơn/); hom = "2026-12-27"; assert.doesNotMatch(m.the(), /Tẩy/);
});
test("lời nhắc Gmail: có ngày, hạn và món hay dùng", () => {
  const l = loiNhacHoaCu(["2026-12-26", "2026-12-28"], [{ ten: "Tẩy", gia: 8000, can: ["Cơ bản"] }, { ten: "Móc khoá", gia: 1, can: [] }]);
  assert.equal(l.tieuDe, "Thứ Bảy 26/12 lớp mua hoạ cụ"); assert.match(l.noiDung, /Thứ Bảy 26\/12 và sáng thứ Hai 28\/12 lớp đi mua/); assert.match(l.noiDung, /trước 21h thứ Sáu 25\/12/); assert.match(l.noiDung, /- Tẩy: 8\.000đ/); assert.doesNotMatch(l.noiDung, /Móc khoá|chuyển khoản/); assert.match(loiNhacHoaCu(["2026-12-26"], [], true).noiDung, /21h thứ Sáu 25\/12 và chuyển khoản\./);
});

test("trúng ngày lớp nghỉ thì bỏ ngày mua đó, ngày sau thành ngày đầu đợt; em báo không cần thì thôi nhắc", () => {
  const nghi = ["2026-12-26"]; assert.equal(cacDot("2026-12-23", 600, [6, 1], nghi)[0], "2026-12-28"); assert.equal(dauDot("2026-12-28"), false); assert.equal(dauDot("2026-12-28", [6, 1], nghi), true);
  let cua = {}, ng = []; const m = taoDatHoaCu({ ds: () => [], ngayMua: () => [6, 1], nghi: () => ng, hom: () => "2026-12-24", phut: () => 600, don: () => cua, khoi: () => "" });
  assert.match(m.the(), /Đợt này em không cần/); assert.ok(m.nhac()); cua = { "2026-12-26": { mon: [], khong: 5 } }; assert.equal(m.nhac(), null); assert.doesNotMatch(m.the(), /không cần/); assert.match(m.the(), /Xem danh sách, đặt/);
  cua = {}; ng = nghi; assert.match(m.nhac().tieuDe, /^Sáng thứ Hai 28\/12/);
});
test("gộp đơn thứ Bảy chưa giao sang sáng thứ Hai, đơn đã giao không mua lại", () => {
  const em = [{ id: "a@x", ten: "An", hoaCu: { "2026-12-26": don([["Tẩy", 1, 8000]]), "2026-12-28": don([["Cọ", 1, 15000]]) } }, { id: "b@x", ten: "Bình", hoaCu: { "2026-12-26": don([["Tẩy", 5, 8000]]) } }], dat = { d: { "2026-12-26": { "b@x": { giao: 3 } } } };
  const g = gopDon(em, dat, ["2026-12-26", "2026-12-28"]); assert.deepEqual(g.mon.map(m => [m.ten, m.sl]), [["Cọ", 1], ["Tẩy", 1]]); assert.deepEqual(g.don.map(d => d.dot).sort(), ["2026-12-26", "2026-12-28"]); assert.equal(g.tong, 23000);
});

test("danh sách hoạ cụ: chưa sửa trên web thì theo bản gốc; sửa rồi mà bản gốc đổi giá sau thì lấy giá mới, món khác giữ như quản lý sửa; Code.gs gộp y hệt", async () => {
  const m = (ma, gia, ten = ma) => ({ ma, ten, loai: "Màu", gia, can: [] }), goc = [m("a", 1), m("b", 2), m("c", 3), m("d", 4)], moi = [m("a", 9), m("b", 2), m("c", 3), m("e", 5)];
  assert.deepEqual(gopDS({}, moi), moi); assert.deepEqual(gopDS({ ds: goc }, moi), moi);
  const cu = { goc, ds: [m("a", 7), m("b", 6), m("d", 4), m("", 8, "Món thêm")] };   // sửa giá a, b; bỏ c; thêm một món
  const ra = gopDS(cu, moi); assert.deepEqual(ra.map(x => [x.ten, x.gia]), [["a", 9], ["b", 6], ["e", 5], ["Món thêm", 8]]);
  const { default: vm } = await import("node:vm"), { readFile } = await import("node:fs/promises"), { HOA_CU } = await import("../data/noi-dung.js"), nd = await readFile(new URL("../data/noi-dung.js", import.meta.url), "utf8"); let loi = false;
  const c = vm.createContext({ console: { error() {}, log() {} }, UrlFetchApp: { fetch: () => { if (loi) throw new Error("mạng"); return { getContentText: () => dung }; } } }); vm.runInContext(await readFile(new URL("../docs/nop-bai-drive/Code.gs", import.meta.url), "utf8"), c);
  const nen = nd.replace(/\{ ma: (".*?"), ten: (".*?"), loai: (".*?"), gia: (\d+?)(000)?, can: (\[.*?\]) \},?/g, (_, m, t, l, g, k, c) => `{ma:${m},ten:${t},loai:${l},gia:${g}${k ? "e3" : ""},can:${c.replace(/, /g, ",")}},`).replace("export const HOA_CU = [", "HOA_CU=["); let dung = nd;
  const giong = (x, y) => assert.deepEqual(JSON.parse(JSON.stringify(x)), JSON.parse(JSON.stringify(y))), G = HOA_CU.map(({ ma, ten, loai, gia, can }) => ({ ma, ten, loai, gia, can }));
  giong(c.dsHoaCu({ ds: goc }), G); const sua = { goc: G.map(x => x.ma === "tay" ? { ...x, gia: 1 } : x), ds: [...G.filter(x => x.ma !== "ho").map(x => x.ma === "co" ? { ...x, gia: 99 } : x), m("", 8, "Món thêm")] }; giong(c.dsHoaCu(sua), gopDS(sua, G)); assert.equal(c.dsHoaCu(sua).find(x => x.ma === "co").gia, 99);
  dung = nen; giong(c.dsHoaCu({ ds: goc }), G); dung = nen + "\n/*\n" + nd.slice(nd.indexOf("export const HOA_CU")) + "\n*/"; giong(c.dsHoaCu({ ds: goc }), G);   // bản web đã nén, có kèm bản gốc trong chú thích
  loi = true; giong(c.dsHoaCu({ ds: goc }), goc);
});

test("VietQR: đúng chuẩn, có mã kiểm tra, đọc lại ra đúng tài khoản; nội dung chuyển khoản không dấu", async () => {
  const { tenMess, chuoiVietQR, docVietQR, tkDung, ndCK, tinDon, tinBaoGia, NGAN_HANG } = await import("../assets/js/hoa-cu.js"), tk = { bin: "970407", so: "0000000000", ten: "NGUYEN VAN THU" };
  const s = chuoiVietQR(tk, 31000, "HC LE AN 2612"); assert.match(s, /^000201010212/); assert.match(s, /5303704540531000/); assert.match(s, /62170813HC LE AN 26126304[0-9A-F]{4}$/); assert.deepEqual(docVietQR(s), { bin: "970407", so: "0000000000" });
  assert.equal(docVietQR("https://example.com"), null); assert.equal(tkDung(tk), true); assert.equal(tkDung({ ...tk, bin: "1" }), false); assert.equal(tkDung({ ...tk, so: "" }), false); assert.equal(new Set(NGAN_HANG.map(x => x[0])).size, NGAN_HANG.length);
  for (const [a, b] of [["https://www.facebook.com/dreamersthachthat", "dreamersthachthat"], ["m.me/a.b.1", "a.b.1"], ["https://www.facebook.com/profile.php?id=1000123", "1000123"], ["https://www.facebook.com/groups/123", ""], ["https://xau.com/abc", ""], ["", ""]]) assert.equal(tenMess(a), b, a);
  const mon = Array.from({ length: 60 }, (_, i) => ({ ten: "Món dài " + i, gia: 9000, sl: 2 })); assert.ok(tinBaoGia("2026-12-26", mon, { ck: "Techcombank 0000000000, NGUYEN VAN THU", nd: "HC LE AN 2612" }).length <= 1000);
  assert.equal(ndCK("Đỗ Thị Quỳnh Hương", "2027-01-02"), "HC THI QUYNH HUONG 0201"); assert.ok(tinDon("Lê An", "2026-12-26", { mon: Array.from({ length: 60 }, (_, i) => ({ ten: "Món dài " + i, gia: 9000, sl: 2 })), ghi: "x".repeat(200) }, false).length <= 1000);
});

test("đơn đi 5 bước: chờ giá, chờ tiền, chờ xác nhận, chờ giao, xong; em sửa món thì phải báo giá lại", () => {
  const d = don([["Tẩy", 2, 8000], ["Cọ", 1, 15000]]), bg = { mon: [{ ten: "Cọ", sl: 1, gia: 20000 }, { ten: "Tẩy", sl: 2, gia: 9000 }], luc: 10 };
  assert.equal(buocDon(d), "gia"); assert.equal(buocDon(d, bg), "tien"); assert.equal(buocDon({ ...d, ck: 11 }, bg), "xacnhan"); assert.equal(buocDon({ ...d, ck: 9 }, bg), "tien"); assert.equal(buocDon({ ...d, ck: 9 }), "xacnhan");
  assert.equal(buocDon({ ...d, ck: 11 }, bg, { thu: 1 }), "giao"); assert.equal(buocDon(d, bg, { thu: 1, giao: 2 }), "xong"); const sua = don([["Tẩy", 3, 8000], ["Cọ", 1, 15000]]); assert.equal(giaDung(sua, bg), null); assert.equal(buocDon(sua, bg), "gia");
  const em = [{ id: "a@x", ten: "An", hoaCu: { "2026-12-26": d } }, { id: "b@x", ten: "Bình", hoaCu: { "2026-12-26": { ...d, ck: 12 } } }], dat = { d: { "2026-12-26": { "b@x": { bg } } }, nhap: { Tẩy: 6000 } }, g = gopDon(em, dat, "2026-12-26");
  assert.deepEqual(g.don.map(x => [x.ten, x.tong, x.buoc]), [["An", 31000, "gia"], ["Bình", 38000, "xacnhan"]]); assert.deepEqual(tienNhap(g.mon, dat.nhap), { tien: 24000, thieu: 1 });
  assert.deepEqual(viecHoaCu(em, dat, "2026-12-25").map(v => v.tieuDe), ["1 em báo đã chuyển khoản hoạ cụ", "1 em đặt hoạ cụ, chờ báo giá"]); assert.deepEqual(viecHoaCu(em, {}, "2027-01-05"), []);
  const tin = tinBaoGia("2026-12-26", bg.mon, { ck: "NH 1, A", nd: "HC AN 2612" }); assert.match(tin, /Tổng: 38\.000đ\nChuyển khoản: NH 1, A\nNội dung: HC AN 2612/); assert.doesNotMatch(tin, /nhập|6\.000/);
});
