import entries from './imenidniSupplement.json';

export interface NamedaySupplement {
  date: string;
  title: string;
  names: string[];
  description?: string | undefined;
  sourceUrl: string;
}

/** Offsets from Orthodox Easter, not fixed dates copied from the source year. */
const easterOffsets: Record<string, number> = {
  wee6: -43, '61ga': -8, '978i': -7, xwby: -6, a1nk: 0,
  ernw: 5, '9ynm': 7, qt31: 39, ku7x: 56, xmnr: 63,
};

export function getNamedaySupplements(year: number, easter: Date): NamedaySupplement[] {
  return entries.flatMap(entry => {
    let date = `${year}-${entry.date}`;
    if (entry.movable) {
      const id = entry.url.split('/').pop() ?? '';
      const offset = easterOffsets[id];
      if (offset === undefined) return [];
      const day = new Date(easter);
      day.setDate(day.getDate() + offset);
      date = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    }
    return [{ date, title: entry.title, names: entry.names, description: entry.description || undefined, sourceUrl: entry.url }];
  });
}