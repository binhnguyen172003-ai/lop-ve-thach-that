import test from 'node:test';
import assert from 'node:assert/strict';
import { LICH_THI, LICH_THI_CAP_NHAT } from '../data/noi-dung.js';

test('chỉ thay đổi lịch thi đã có thông báo mới và giữ mốc dự kiến cũ', () => {
  assert.equal(LICH_THI_CAP_NHAT, '2026-12-06');
  assert.deepEqual(LICH_THI.filter(e => e.truong === 'XD').map(e => [e.ngay,e.hienThi]), [['2027-03-28','28/3'],['2027-05-09','9/5']]);
  assert.equal(LICH_THI.find(e => e.truong === 'MTCN').ngay, '2027-05-29');
  assert.deepEqual(LICH_THI.filter(e => e.truong === 'HAU').map(e => e.ngay), ['2027-06-17','2027-06-19']);
  assert.deepEqual(LICH_THI.filter(e => e.truong === 'QG').map(e => e.ngay), ['2027-04-04','2027-05-09','2027-05-23']);
  assert.deepEqual(LICH_THI.filter(e => e.truong === 'SP').map(e => e.ngay), ['2027-05-16','2027-06-15']);
  assert.equal(LICH_THI.find(e => e.truong === 'THPT').ngay, '2027-06-11');
});
