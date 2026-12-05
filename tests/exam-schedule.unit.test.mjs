import test from 'node:test';
import assert from 'node:assert/strict';
import { LICH_THI, LICH_THI_CAP_NHAT, LICH_THI_THAM_KHAO_2026, BO_LOC_TRUONG } from '../data/noi-dung.js';

test('lịch 2027 cập nhật HUCE, chỉ dùng các mốc thực sự công bố để đếm ngược', () => {
  assert.equal(LICH_THI_CAP_NHAT, '2026-12-06');
  assert.deepEqual(LICH_THI.filter(e => e.truong === 'XD').map(e => e.ngay), ['2027-03-28','2027-05-09']);
  assert.equal(LICH_THI.find(e => e.truong === 'MTCN').ngay, '2027-05-29');
  assert.deepEqual(LICH_THI.filter(e => e.truong === 'HAU').map(e => e.ngay), ['2027-06-17','2027-06-19']);
  assert.ok(LICH_THI.filter(e => e.truong !== 'THPT').every(e => e.nguon && !e.chinhThuc && e.namCu && e.chenhLech));
  for (const ref of LICH_THI_THAM_KHAO_2026) {
    assert.ok(!LICH_THI.some(e => e.truong === ref.truong));
    assert.ok(BO_LOC_TRUONG.some(e => e.truong === ref.truong));
    assert.ok(ref.moc && ref.nguon);
  }
  assert.equal(LICH_THI_THAM_KHAO_2026.length, 4);
});
