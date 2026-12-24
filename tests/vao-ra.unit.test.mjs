import test from "node:test"; import assert from "node:assert/strict"; import vm from "node:vm"; import { readFile } from "node:fs/promises";
import { GIO_HET, hanKPI, kpiToiHan, maVR, phutSom } from "../assets/js/vao-ra.js";
const x = vm.createContext({ console }); vm.runInContext(await readFile(new URL("../docs/nop-bai-drive/Code.gs", import.meta.url), "utf8"), x); const may = m => vm.runInContext(m, x);
test("về sớm tính theo giờ hết ca, web và máy chủ như nhau", () => { for (const [ca, gio, mong] of [["toi", "20:40", 20], ["toi", "21:00", 0], ["toi", "22:30", 0], ["sang", "12:00", 30], ["chieu", "17:29", 1]]) { const v = { ngay: "2026-12-22", ca, ra: Date.parse(`2026-12-22T${gio}:00+07:00`) }; assert.equal(phutSom(v), mong); assert.equal(may("phutSomCa")(v), mong); assert.equal(may("GIO_CA")[ca][2], GIO_HET[ca]); } assert.equal(phutSom({ ngay: "2026-12-22", ca: "toi" }), 0); });
test("hạn KPI và lúc nhắc trên web", () => {
  for (let m = 1; m <= 12; m++) for (const han of [undefined, 25, 28, 31]) { const t = `2027-${String(m).padStart(2, "0")}`; assert.equal(hanKPI(t, { han }), may("hanKPI")(t, { han })); } assert.equal(hanKPI("2027-02"), "2027-02-28");
  assert.equal(kpiToiHan("2026-12-24"), null); assert.deepEqual(kpiToiHan("2026-12-26"), { thang: "2026-12", han: "2026-12-31" }); assert.equal(kpiToiHan("2027-01-05").thang, "2026-12"); assert.equal(kpiToiHan("2027-01-06"), null); assert.equal(maVR("2026-12-22", "toi", "Kim Quan", "a@x"), "ca__2026-12-22__toi__kim-quan__a@x");
});
