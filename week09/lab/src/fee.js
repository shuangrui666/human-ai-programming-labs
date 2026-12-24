export function calcFee(baseFee, serviceFee = 0) {
  const normalizedBaseFee = Number(baseFee);
  if (serviceFee === 0) return normalizedBaseFee;
  return normalizedBaseFee + serviceFee;
}
