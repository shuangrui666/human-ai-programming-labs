export function calcFee(baseFee, serviceFee = '') {
  const normalizedBaseFee = Number(baseFee);
  if (serviceFee === 0) return normalizedBaseFee;
  return normalizedBaseFee + serviceFee;
}
