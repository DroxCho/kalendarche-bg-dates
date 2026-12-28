// Pure layout helper for leave bars; no react-native imports so `bun test` can run it.

/**
 * Gives every bar a row it keeps across neighbouring cells, as the website's calendar does: a long suggestion stays
 * on one line while its shorter variants run under it. Takes each cell's bars in order of importance and returns,
 * per cell, the bars by row with `null` for an empty row above a filled one.
 */
export function barLanes<T extends { id: string }>(cells: readonly (readonly T[])[]): (T | null)[][] {
  type Run = { from: number; to: number; order: number; bars: T[] };
  const runs: Run[] = [];
  let open = new Map<string, Run>();
  cells.forEach((bars, i) => {
    const next = new Map<string, Run>();
    bars.forEach((bar, order) => {
      let run = open.get(bar.id);
      if (run) {
        run.to = i;
        run.bars.push(bar);
      } else {
        run = { from: i, to: i, order, bars: [bar] };
        runs.push(run);
      }
      next.set(bar.id, run);
    });
    open = next;
  });
  runs.sort((a, b) => a.from - b.from || a.order - b.order);
  const ends: number[] = [];
  const out: (T | null)[][] = cells.map(() => []);
  for (const run of runs) {
    let lane = ends.findIndex((end) => end < run.from);
    if (lane === -1) lane = ends.length;
    ends[lane] = run.to;
    run.bars.forEach((bar, k) => {
      const cell = out[run.from + k];
      if (!cell) return;
      while (cell.length < lane) cell.push(null);
      cell[lane] = bar;
    });
  }
  return out;
}
