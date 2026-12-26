export interface SchoolBreak {
  start: string;
  end: string;
}

/**
 * School holidays and non-school days for grades I–XI from the Ministry of
 * Education's yearly orders (summer excluded). Sources:
 * 2025/2026: https://www.mon.bg/nfs/2025/07/pr_zapoved-grafik-uchebno-vreme25-26_23072025.pdf
 * 2026/2027: https://www.mon.bg/nfs/2026/08/4-zapoved_grafik-na-uchebno-vreme-2026-2027-31082026.pdf
 */
export const SCHOOL_BREAKS: SchoolBreak[] = [
  { start: '2025-12-24', end: '2026-01-04' },
  { start: '2026-01-31', end: '2026-02-02' },
  { start: '2026-03-02', end: '2026-03-02' },
  { start: '2026-04-04', end: '2026-04-13' },
  { start: '2026-10-31', end: '2026-11-02' },
  { start: '2026-12-24', end: '2027-01-03' },
  { start: '2027-01-30', end: '2027-02-02' },
  { start: '2027-04-03', end: '2027-04-11' },
  { start: '2027-05-05', end: '2027-05-05' },
  { start: '2027-05-07', end: '2027-05-07' },
  { start: '2027-05-25', end: '2027-05-25' },
];

/** The 2027/2028 school year's order is not published yet; later dates are unknown. */
export const SCHOOL_BREAKS_KNOWN_THROUGH = '2027-09-14';
