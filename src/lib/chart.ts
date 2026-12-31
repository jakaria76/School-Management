/** Round axis steps from the top value down to zero. */
export function axisTicks(highest: number) {
  const max = Math.max(highest, 1);
  const magnitude = 10 ** Math.floor(Math.log10(max));
  const step = [0.25, 0.5, 1, 2.5].map((s) => s * magnitude).find((s) => s * 4 >= max) ?? magnitude * 2.5;
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step).reverse();
}
export const SHORT_MONTHS = ["জানু", "ফেব্রু", "মার্চ", "এপ্রি", "মে", "জুন", "জুলা", "আগ", "সেপ্ট", "অক্টো", "নভে", "ডিসে"];
