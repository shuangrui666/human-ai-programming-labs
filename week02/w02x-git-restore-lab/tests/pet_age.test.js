'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  classifyPetAge,
  formatReport,
  main,
} = require('../src/pet_age.js');

test('正常输入：幼年', () => {
  assert.equal(classifyPetAge(0.5), '幼年');
});

test('正常输入：成年', () => {
  assert.equal(classifyPetAge(3), '成年');
});

test('正常输入：老年', () => {
  assert.equal(classifyPetAge(12), '老年');
});

test('边界 age=0 → 幼年', () => {
  assert.equal(classifyPetAge(0), '幼年');
});

test('边界 age=1 → 成年（不是幼年）', () => {
  assert.equal(classifyPetAge(1), '成年');
});

test('边界 age=6.999 → 成年', () => {
  assert.equal(classifyPetAge(6.999), '成年');
});

test('边界 age=7 → 老年（不是成年）', () => {
  assert.equal(classifyPetAge(7), '老年');
});

test('非法输入：负数抛 RangeError', () => {
  assert.throws(() => classifyPetAge(-1), RangeError);
});

test('非法输入：NaN 抛 TypeError', () => {
  assert.throws(() => classifyPetAge(Number.NaN), TypeError);
});

test('非法输入：字符串抛 TypeError', () => {
  assert.throws(() => classifyPetAge('3'), TypeError);
});

test('关键函数可调用：formatReport 输出完整文案', () => {
  assert.equal(formatReport('豆豆', 7), '豆豆 7 岁，分类：老年');
});

test('CLI：正常参数返回退出码 0', () => {
  assert.equal(main(['豆豆', '3']), 0);
});

test('CLI：缺少参数返回退出码 2', () => {
  assert.equal(main(['豆豆']), 2);
});

test('CLI：年龄非数字返回退出码 2', () => {
  assert.equal(main(['豆豆', 'abc']), 2);
});

test('CLI：年龄为负数返回退出码 2', () => {
  assert.equal(main(['豆豆', '-1']), 2);
});
