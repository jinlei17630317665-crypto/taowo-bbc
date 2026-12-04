import assert from 'node:assert/strict';
import test from 'node:test';
import { createState, migrateState } from '../src/seed/state.mjs';

const phones = {
  'lin-jiacheng': '13800138001',
  'wu-jianming': '13800138002',
  'zhou-minyi': '13800138003',
  'xu-qinghe': '13800138004',
  'he-wenbo': '13800138005',
  'zhao-wanqing': '13800138006',
  'chen-siyuan': '13800138007',
  'zheng-haoran': '13800138008'
};

test('all eight built-in buyers have their assigned login phone', () => {
  const { members } = createState();
  assert.deepEqual(Object.fromEntries(members.map(member => [member.id, member.phone])), phones);
});

test('older buyer state adds missing login phones without discarding saved phone numbers or transaction data', () => {
  const legacy = {
    ...createState(), version: 3,
    members: [
      { id: 'lin-jiacheng', points: 77 },
      { id: 'wu-jianming', phone: '13600000013', active: false },
      { id: 'other-buyer', phone: '13800138003' },
      { id: 'zhou-minyi' }
    ],
    cart: { 'lin-jiacheng': [{ qty: 5 }] }
  };
  const upgraded = migrateState(legacy);
  assert.equal(upgraded.members[0].phone, phones['lin-jiacheng']);
  assert.equal(upgraded.members[0].points, 77);
  assert.deepEqual(upgraded.members[1], legacy.members[1]);
  assert.deepEqual(upgraded.members[2], legacy.members[2]);
  assert.equal(upgraded.members[3].phone, undefined);
  assert.deepEqual(upgraded.cart, legacy.cart);
  assert.deepEqual(upgraded.orders, legacy.orders);
  assert.equal(migrateState(upgraded), upgraded);
});
