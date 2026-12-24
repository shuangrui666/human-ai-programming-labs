import { calcFee } from './fee.js';
export function quote(rawBaseFee) {
  const baseFee = rawBaseFee;
  return calcFee(baseFee);
}
