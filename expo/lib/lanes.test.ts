import { expect, test } from "bun:test";

import { barLanes } from "./lanes";

const long = { id: "long" };
const a = { id: "a" };
const b = { id: "b" };
const saved = { id: "saved" };

test("a long suggestion keeps the first row and its short variants share the second", () => {
  const rows = barLanes([[long, a], [long, a], [long], [long, b], [long, b]]);
  expect(rows).toEqual([[long, a], [long, a], [long], [long, b], [long, b]]);
});

test("a bar that starts mid-week goes under the ones already running and leaves the row above empty elsewhere", () => {
  const rows = barLanes([[long], [saved, long], [long], []]);
  expect(rows).toEqual([[long], [long, saved], [long], []]);
});

test("a short variant alone in a cell stays on its own row", () => {
  const rows = barLanes([[long, a], [a], []]);
  expect(rows).toEqual([[long, a], [null, a], []]);
});
