'use strict';

// 宠物年龄分类核心模块（第二周补充实验基线文件）
// 规则：age < 1 → 幼年；1 <= age < 7 → 成年；age >= 7 → 老年

const YOUNG_LIMIT = 1;
const SENIOR_LIMIT = 7;

const STAGE_YOUNG = '幼年';
const STAGE_ADULT = '成年';
const STAGE_SENIOR = '老年';

function classifyPetAge(age) {
  if (typeof age !== 'number' || !Number.isFinite(age)) {
    throw new TypeError('age 必须是有限数字，收到：' + String(age));
  }
  if (age < 0) {
    throw new RangeError('age 不能为负数，收到：' + age);
  }
  if (age < YOUNG_LIMIT) {
    return STAGE_YOUNG;
  }
  if (age < SENIOR_LIMIT) {
    return STAGE_ADULT;
  }
  return STAGE_SENIOR;
}

function formatReport(name, age) {
  return name + ' ' + age + ' 岁，分类：' + classifyPetAge(age);
}

function main(argv) {
  const name = argv[0];
  const rawAge = argv[1];
  if (!name || rawAge === undefined || rawAge === '') {
    console.error('用法：node src/pet_age.js <宠物名称> <年龄>');
    return 2;
  }
  if (!/^\d+(\.\d+)?$/.test(rawAge)) {
    console.error('年龄必须是非负数字，收到：' + rawAge);
    return 2;
  }
  console.log(formatReport(name, Number(rawAge)));
  return 0;
}

if (require.main === module) {
  process.exitCode = main(process.argv.slice(2));
}

module.exports = {
  YOUNG_LIMIT,
  SENIOR_LIMIT,
  STAGE_YOUNG,
  STAGE_ADULT,
  STAGE_SENIOR,
  classifyPetAge,
  formatReport,
  main,
};
