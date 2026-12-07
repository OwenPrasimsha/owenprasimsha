// Hitungan invoice. Semua berjalan di browser.
export const CURRENCIES = { IDR: 0, USD: 2, AUD: 2, SGD: 2, EUR: 2 } as const; // jumlah desimal
export type Currency = keyof typeof CURRENCIES;

// toFixed membuang sisa floating point (1.005 × 100 = 100.4999…) sebelum dibulatkan
export const round = (n: number, digits: number) => Math.round(Number((n * 10 ** digits).toFixed(6))) / 10 ** digits;

/**
 * Baca angka yang diketik dengan format apa pun: "1.500.000", "1,500.00", "1.500,00", "Rp 1.500.000,-".
 * Satu pemisah diikuti tepat 3 digit = ribuan ("1.500" = 1500), kecuali diawali nol ("0.125").
 */
export function parse(input: string) {
  const s = input.replace(/\p{L}+\.?/gu, "").replace(/[^\d.,-]/g, "");
  const sign = s.startsWith("-") ? -1 : 1;
  const n = s.replace(/-/g, "");
  const last = Math.max(n.lastIndexOf("."), n.lastIndexOf(","));
  if (last < 0) return sign * Number(n);
  const whole = n.slice(0, last), rest = n.slice(last + 1), mark = n[last];
  const other = mark === "." ? "," : ".";
  const thousands = whole.includes(mark) || (!whole.includes(other) && rest.length === 3 && /[1-9]/.test(whole));
  const digits = whole.replace(/[.,]/g, "");
  return sign * Number(thousands ? digits + rest : `${digits || 0}.${rest || 0}`);
}

// IDR memakai format Indonesia; lainnya en-US agar dolar tidak tertukar ($, A$, SGD)
const locale = (c: Currency) => (c === "IDR" ? "id-ID" : "en-US");
export const money = (n: number, c: Currency) =>
  new Intl.NumberFormat(locale(c), { style: "currency", currency: c, minimumFractionDigits: CURRENCIES[c], maximumFractionDigits: CURRENCIES[c] }).format(n);
/** Angka tanpa simbol. Maks 2 desimal, supaya hasilnya selalu terbaca sama lagi oleh parse(). */
export const plain = (n: number, c: Currency, digits = 2, fixed = false) =>
  new Intl.NumberFormat(locale(c), { minimumFractionDigits: fixed ? digits : 0, maximumFractionDigits: digits }).format(n);

export interface Item { text: string; qty: string; price: string }
export interface Amounts { items: Item[]; currency: Currency; discount: string; discountType: string; taxRate: string }

const positive = (s: string) => Math.max(0, round(parse(s), 2));

export function totals({ items, currency, discount, discountType, taxRate }: Amounts) {
  const d = CURRENCIES[currency];
  const lines = items.map((i) => {
    const qty = positive(i.qty), price = round(parse(i.price), d);
    return { text: i.text.trim(), qty, price, amount: round(qty * price, d) };
  });
  const subtotal = round(lines.reduce((sum, l) => sum + l.amount, 0), d);
  const off = positive(discount), base = Math.max(0, subtotal);
  const discountRate = discountType === "percent" ? Math.min(100, off) : 0;
  const discounted = discountType === "percent" ? round((base * discountRate) / 100, d) : Math.min(base, round(off, d));
  const rate = positive(taxRate);
  const tax = round(((subtotal - discounted) * rate) / 100, d);
  return { lines, subtotal, discountRate, discount: discounted, taxRate: rate, tax, total: round(subtotal - discounted + tax, d) };
}

/** "INV-009" → "INV-010". Bila angka terakhir adalah tahun ("001/INV/XII/2026"), angka pertama yang naik. */
export function nextNumber(number: string) {
  const groups = [...number.matchAll(/\d+/g)];
  if (!groups.length) return number;
  const last = groups[groups.length - 1];
  const g = /^(19|20)\d\d$/.test(last[0]) ? groups[0] : last;
  const up = String(BigInt(g[0]) + 1n).padStart(g[0].length, "0");
  return number.slice(0, g.index) + up + number.slice(g.index + g[0].length);
}
