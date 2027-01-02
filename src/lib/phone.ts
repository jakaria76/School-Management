const western = (v: string) => v.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));

/** A Bangladeshi mobile number however it was typed, as 01XXXXXXXXX; null when it is not one. */
export function mobile(typed: string) {
  const digits = western(typed).replace(/[\s()+.-]/g, "").replace(/^(00)?880?(?=1)/, "0");
  return /^01[3-9]\d{8}$/.test(digits) ? digits : null;
}
