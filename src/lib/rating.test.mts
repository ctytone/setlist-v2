// Run with `npm test`. isValidRating is the server's only check on ratings
// sent from browsers, so it must refuse everything that isn't a whole 1–10.
import assert from "node:assert/strict";
import { test } from "node:test";

import { describeRating, isValidRating } from "./rating.ts";

test("isValidRating accepts whole numbers 1–10", () => {
  for (let r = 1; r <= 10; r++) assert.equal(isValidRating(r), true);
});

test("isValidRating refuses everything else", () => {
  for (const bad of [0, 11, -1, 2.5, NaN, Infinity, "5", null, undefined]) {
    assert.equal(isValidRating(bad), false, `${String(bad)} should be refused`);
  }
});

test("describeRating shows stars", () => {
  assert.equal(describeRating(2), "1 star");
  assert.equal(describeRating(7), "3.5 stars");
  assert.equal(describeRating(10), "5 stars");
});
