import { test } from "node:test";
import { strictEqual } from "node:assert";
import { GO_KHOI_CA, hayHocCa, thuocDanhSachCa } from "../assets/js/danh-sach-ca.js";

const hocVien = { id: "hv-1", ten: "Nguyễn Văn An", coso: "Bình Phú" };
const key = "2026-10-10_sang";

test("học viên mặc định ở cơ sở gốc và không bị trùng ở cơ sở khác", () => {
  strictEqual(thuocDanhSachCa(hocVien, {}, "Bình Phú", key), true);
  strictEqual(thuocDanhSachCa(hocVien, {}, "Kim Quan", key), false);
  strictEqual(thuocDanhSachCa(hocVien, { ["cs:" + key]: "Kim Quan" }, "Bình Phú", key), false);
  strictEqual(thuocDanhSachCa(hocVien, { ["cs:" + key]: "Kim Quan" }, "Kim Quan", key), true);
});

test("thêm vào ca khác và gỡ khỏi ca không đổi dữ liệu hồ sơ hay điểm danh", () => {
  const diemDanh = { [key]: "co", ["cs:" + key]: "Bình Phú" };
  const them = { ...diemDanh, ["ds:" + key]: "Kim Quan" };
  const go = { ...them, ["ds:" + key]: GO_KHOI_CA };
  strictEqual(thuocDanhSachCa(hocVien, them, "Kim Quan", key), true);
  strictEqual(thuocDanhSachCa(hocVien, them, "Bình Phú", key), false);
  strictEqual(thuocDanhSachCa(hocVien, go, "", key), false);
  strictEqual(go[key], "co");
  strictEqual(go["cs:" + key], "Bình Phú");
  strictEqual(hocVien.ten, "Nguyễn Văn An");
});

test("em hay học ca: theo điểm danh cùng thứ cùng ca trong 28 ngày, lịch em chọn, lời báo và anh chị thêm tay", () => {
  const k = "2026-12-23_toi";   // thứ Tư
  strictEqual(hayHocCa({}, {}, k), "");
  strictEqual(hayHocCa({ "2026-12-16_toi": "co" }, {}, k), "da");
  strictEqual(hayHocCa({ "2026-11-25_toi": "vang" }, {}, k), "da");
  strictEqual(hayHocCa({ "2026-11-18_toi": "co" }, {}, k), "");            // quá 28 ngày
  strictEqual(hayHocCa({ "2026-12-16_chieu": "co", "2026-12-15_toi": "co" }, {}, k), "");   // khác ca, khác thứ
  strictEqual(hayHocCa({ "2026-12-16_toi": "bu" }, {}, k), "");            // học bù một lần
  strictEqual(hayHocCa({}, { lichEm: ["T4-toi"] }, k), "lich");
  strictEqual(hayHocCa({}, { lichEm: ["T5-toi"] }, k), "");
  strictEqual(hayHocCa({}, { hoiDi: { [k]: "nghi" } }, k), "lich");
  strictEqual(hayHocCa({ [k]: "co" }, {}, k), "lich");
  strictEqual(hayHocCa({ ["ds:" + k]: "Kim Quan" }, {}, k), "lich");
  strictEqual(hayHocCa({ ["ds:" + k]: GO_KHOI_CA }, {}, k), "");
});
