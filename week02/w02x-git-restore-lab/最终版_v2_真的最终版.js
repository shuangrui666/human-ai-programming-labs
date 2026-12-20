// 文件名：最终版_v2_真的最终版.js
// 文件名写着「真的最终版」，但同样没有任何版本记录可佐证。
// 与 v1 的差别：成年上限改成了 age <= 7（改动意图无人记录）。

function classifyPetAge(age) {
  if (age < 1) {
    return '幼年';
  }
  if (age <= 7) {
    return '成年';
  }
  return '老年';
}

if (require.main === module) {
  const name = process.argv[2];
  const age = Number(process.argv[3]);
  console.log(name + ' ' + age + ' 岁 -> ' + classifyPetAge(age));
}

module.exports = { classifyPetAge };
