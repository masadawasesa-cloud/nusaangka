// Number and period formatting helpers, shared by every page.

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// 284438.8 -> "284,438.8"; keeps the minus sign and the given decimals.
export function fmtNum(value, decimals = 2) {
  const fixed = Math.abs(value).toFixed(decimals);
  const [whole, frac] = fixed.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (value < 0 ? '−' : '') + grouped + (frac ? '.' + frac : '');
}

export function fmtPct(value, decimals = 2) {
  return fmtNum(value, decimals) + '%';
}

// "2026-10" -> "Oct 2026"; "2026-10" with long=true -> "October 2026".
export function monthLabel(period, long = false) {
  const [y, m] = period.split('-').map(Number);
  return `${(long ? MONTHS_LONG : MONTHS)[m - 1]} ${y}`;
}

// "2026-Q3" -> "Q3 2026".
export function quarterLabel(period) {
  const [y, q] = period.split('-');
  return `${q} ${y}`;
}

// Absolute month counter, so time axes can space points by real time
// (the inflation series has December-only points before 2023).
export function monthIndex(period) {
  const [y, m] = period.split('-').map(Number);
  return y * 12 + (m - 1);
}

// Signed change in percentage points, spelled out: "−0.05".
export function fmtPoints(value, decimals = 2) {
  const sign = value > 0 ? '+' : '';
  return sign + fmtNum(value, decimals);
}
