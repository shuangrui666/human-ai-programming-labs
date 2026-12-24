import { calcFee } from './fee.js';
export function quote(rawBaseFee) {
  const baseFee = Number(rawBaseFee);
  return calcFee(baseFee, 0);
}
