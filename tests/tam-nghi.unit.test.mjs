import test from "node:test"; import assert from "node:assert/strict"; import { readFile } from "node:fs/promises"; import vm from "node:vm";
import { dangNghi, sapNghi, datNghi, hocLai, ngayTrongNghi, nhanNghi } from "../assets/js/tam-nghi.js"; import { tinhChoEm } from "../assets/js/kiem-bai.js";
const r = { tamNghi: [{ tu: "2026-12-20", den: "2027-01-01", lyDo: "bận thi" }] };
test("nghỉ từ ngày bắt đầu, tự học lại đúng ngày hẹn; không hẹn thì nghỉ tới khi bấm học lại", () => {
  assert.equal(dangNghi(r, "2026-12-19"), null); assert.ok(dangNghi(r, "2026-12-20")); assert.ok(dangNghi(r, "2026-12-31")); assert.equal(dangNghi(r, "2027-01-01"), null);
  assert.ok(sapNghi(r, "2026-12-10")); const mo = { tamNghi: [{ tu: "2026-12-20", den: "" }] }; assert.ok(dangNghi(mo, "2028-01-01")); assert.equal(dangNghi(mo, ""), null);
  assert.equal(dangNghi({}, "2026-12-20"), null); assert.equal(dangNghi({ tamNghi: "x" }, "2026-12-20"), null); assert.match(nhanNghi(mo.tamNghi[0]), /chưa hẹn/);
  assert.equal(ngayTrongNghi(r, "2026-12-01", "2026-12-22").length, 3);
});
test("sửa đợt đang nghỉ thì thay, đợt đã qua được giữ, học lại sớm thì đóng đợt", () => {
  const cu = { tamNghi: [{ tu: "2026-10-01", den: "2026-10-08" }, ...r.tamNghi] };
  const moi = datNghi(cu, "2026-12-22", { tu: "2026-12-20", den: "2027-02-01", lyDo: " x " }); assert.deepEqual(moi.map(n => n.den), ["2026-10-08", "2027-02-01"]); assert.equal(moi[1].lyDo, "x");
  assert.deepEqual(hocLai(cu, "2026-12-22").map(n => n.den), ["2026-10-08", "2026-12-22"]); assert.equal(hocLai(r, "2026-12-20").length, 0); assert.equal(hocLai(r, "2026-12-10").length, 0);
});
test("bài tới hạn trong lúc nghỉ không tính nợ, đã nộp thì vẫn tính", () => {
  assert.equal(tinhChoEm({ han: "2026-12-25" }, r), false); assert.equal(tinhChoEm({ han: "2027-01-05" }, r), true); assert.equal(tinhChoEm({ han: "2026-12-25" }, r, 1), true);
});
test("báo cáo và lời nhắc trên Google bỏ qua bạn tạm nghỉ, giống trên web", async () => {
  const c = vm.createContext({ console, Utilities: { formatDate: d => new Date(+d + 7 * 36e5).toISOString().slice(0, 10) } }); vm.runInContext(await readFile("docs/nop-bai-drive/Code.gs", "utf8"), c);
  const vang = { "2026-12-18_toi": "vang", "2026-12-19_toi": "vang" }, bai = [["b1", { ten: "A", han: "2026-12-21" }], ["b2", { ten: "B", han: "2026-12-22" }]];
  const hv = [["a@x", { ten: "An", ...r }], ["b@x", { ten: "Bi" }]], dd = { "a@x": vang, "b@x": vang };
  const s = c.tinhHinhSang(hv, bai, {}, dd, {}, "2026-12-23"); assert.equal(s.soHv, 1); assert.deepEqual([...s.chuY].map(x => x[0]), ["Bi"]); assert.match(s.tamNghi[0], /An \(học lại 01\/01\)/);
  const l = c.tinhHinhSang(hv, bai, {}, dd, {}, "2027-01-01"); assert.equal(l.soHv, 2); assert.deepEqual([...l.hocLai], ["An"]); assert.deepEqual([...l.chuY].map(x => x[0]), ["Bi"]);
  // Đặt ngày nghỉ lùi về trước: các buổi vắng trong đợt nghỉ không quay lại khi em đi học lại; bài nộp trước khi nghỉ vẫn chờ chấm
  const lui = [["a@x", { ten: "An", tamNghi: [{ tu: "2026-12-10", den: "2026-12-23" }] }]]; assert.equal(c.tinhHinhSang(lui, [], {}, dd, {}, "2026-12-23").chuY.length, 0);
  assert.equal(c.tinhHinhSang(hv, bai, { "a@x": { baitap: { b1: Date.parse("2026-12-19") } } }, {}, {}, "2026-12-23").choCham.length, 1);
  assert.equal(c.tongHopKhoa(hv, bai, [], "2026-12-23")[0].no.length, 1); assert.equal(c.tongHopKhoa(hv, bai, [], "2027-01-02")[0].no.length, 1);
});
