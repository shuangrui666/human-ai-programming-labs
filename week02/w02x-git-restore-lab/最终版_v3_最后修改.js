// 文件名：最终版_v3_最后修改.js
// 文件名强调「最后修改」，可修改时间只说明谁最晚被动过，不说明谁是对的。
// 与 v1 的差别：幼年判定改成 age <= 1（改动意图无人记录）。

function classifyPetAge(age) {
  if (age <= 1) {
    return '幼年';
  }
  if (age < 7) {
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
