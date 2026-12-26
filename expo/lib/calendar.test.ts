import { expect, test } from "bun:test";

import { leaveIdeasOn } from "./calendar";

test("a day inside a break lists the long leave idea, then its shorter variants", () => {
  const variants = (key: string) => leaveIdeasOn(key).map((h) => h.vacationVariant);
  expect(variants("2026-12-26")).toEqual([0, 1, 2]);
  expect(variants("2026-12-20")).toEqual([0, 1]);
  expect(variants("2026-12-30")).toEqual([0, 2]);
  expect(variants("2026-12-16")).toEqual([]);
});
