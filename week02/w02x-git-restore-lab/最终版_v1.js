// 文件名：最终版_v1.js
// 自称「最终版」，但没有提交记录，无法证明它是不是真正在用的版本。
// 分类规则：< 1 幼年；1 <= age < 7 成年；>= 7 老年

function classifyPetAge(age) {
  if (age < 1) {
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
