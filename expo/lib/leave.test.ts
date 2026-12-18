import { expect, test } from "bun:test";

import { datesBetween, missingLeaveDates, toRanges } from "./leave";

test("consecutive suggested dates are saved as one leave entry", () => {
  expect(toRanges(["2026-12-22", "2026-12-21", "2026-12-23"])).toEqual([{ startDate: "2026-12-21", endDate: "2026-12-23" }]);
});

test("suggested dates split by a holiday become separate entries", () => {
  expect(toRanges(["2027-05-05", "2027-05-07"])).toEqual([
    { startDate: "2027-05-05", endDate: "2027-05-05" },
    { startDate: "2027-05-07", endDate: "2027-05-07" },
  ]);
});

test("dates already saved as leave are not saved again", () => {
  const saved = [{ startDate: "2026-12-21", endDate: "2026-12-22" }];
  expect(missingLeaveDates(["2026-12-21", "2026-12-22", "2026-12-23"], saved)).toEqual(["2026-12-23"]);
});

test("a range crossing a month end lists every day", () => {
  expect(datesBetween("2026-12-30", "2027-01-02")).toEqual(["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);
});
