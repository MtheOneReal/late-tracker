// All fine rules live here.
export const TZ = 'Asia/Phnom_Penh';
export const FIRST_FINE = 2;     // first 30 minutes after the grace period
export const STEP_FINE = 0.5;    // added for every further 30 minutes
export const STEPS = 7;          // 8:30 to 12:00, and 1:30 to 5:00
const START = { am: 8 * 60 + 30, pm: 13 * 60 + 30 };

export const iso = (d) => d.toISOString().slice(0, 10);
export const parse = (s) => new Date(s + 'T00:00:00Z');
export const addDays = (s, n) => { const d = parse(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
export const nowMinutes = () => {
  const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).split(':');
  return +h * 60 + +m;
};
const clock = (min) => { const h = Math.floor(min / 60); return `${h > 12 ? h - 12 : h}:${String(min % 60).padStart(2, '0')}`; };
export const bandLabel = (half, step) => `${clock(START[half] + step * 30 + 1)}–${clock(START[half] + step * 30 + 30)}`;
export const fineFor = (step) => FIRST_FINE + step * STEP_FINE;

// Which time band a clock time (in minutes) falls in. Exactly 8:30 is still on time.
export function bandAt(min) {
  for (const half of ['am', 'pm']) {
    const step = Math.ceil((min - START[half]) / 30) - 1;
    if (min > START[half] && step < STEPS) return { half, step };
  }
  return null;
}

export const isWorkday = (s, cfg) => cfg.workdays.includes(parse(s).getUTCDay()) && !cfg.daysOff.includes(s);

// Working days the fine has stayed unpaid after the late day.
export function daysUnpaid(date, until, cfg) {
  let n = 0;
  for (let d = addDays(date, 1); d <= until; d = addDays(d, 1)) if (isWorkday(d, cfg)) n++;
  return n;
}
export const amountOn = (e, until, cfg) => fineFor(e.step) * (1 + daysUnpaid(e.date, until, cfg)); // the same fine is added each working day;

// What an entry is worth now. Paid fines are frozen. Unpaid fines stop growing when their round ends.
export function amountOf(e, round, cfg, now = today()) {
  if (e.custom != null) return e.custom;
  if (e.status === 'paid') return e.paidAmount;
  return amountOn(e, round && round.endDate ? round.endDate : now, cfg);
}

export function totals(entries, round, cfg, now) {
  const t = { earned: 0, used: 0, unpaid: 0, lates: entries.length, pot: 0, bank: 0, cash: 0, unknown: 0 };
  for (const e of entries) {
    const a = amountOf(e, round(e), cfg, now);
    if (e.status !== 'paid') { t.unpaid += a; continue; }
    t.earned += a;
    if (e.used) t.used += a;
    t[e.method || 'unknown'] += a;
  }
  t.pot = t.earned - t.used;
  return t;
}
