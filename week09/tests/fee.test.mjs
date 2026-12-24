// W09 frozen acceptance assertions T1-T4 (approved in W09-A; do not modify to fit implementation).
import test from 'node:test';
import assert from 'node:assert/strict';
import { calcFee } from '../lab/src/fee.js';
import { quote } from '../lab/src/quote.js';

test('T1 quote 数字输入走默认参数', () => {
  const r = quote(100);
  assert.strictEqual(r, 100);
  assert.strictEqual(typeof r, 'number');
});

test('T2 quote 数字字符串输入走默认参数', () => {
  const r = quote('100');
  assert.strictEqual(r, 100);
  assert.strictEqual(typeof r, 'number');
});

test('T3 calcFee 显式数字附加费（数字主费用）', () => {
  assert.strictEqual(calcFee(100, 10), 110);
});

test('T4 calcFee 显式数字附加费（数字字符串主费用）', () => {
  assert.strictEqual(calcFee('100', 10), 110);
});
