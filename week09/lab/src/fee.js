export function calcFee(baseFee, serviceFee = '') {
  const normalizedBaseFee = Number(baseFee);
  const normalizedServiceFee = Number(serviceFee);
  if (normalizedServiceFee === 0) return normalizedBaseFee;
  return normalizedBaseFee + normalizedServiceFee;
}
