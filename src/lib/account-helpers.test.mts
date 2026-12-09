// Run with `npm test`. Checks the small helpers behind the account and profile pages.
import assert from "node:assert/strict";
import { test } from "node:test";

import { toCsv } from "./csv.ts";
import { describeDevice } from "./device.ts";
import { normalizeUsername } from "./username.ts";

test("normalizeUsername lowercases and trims valid names", () => {
  assert.equal(normalizeUsername(" Chris_T "), "chris_t");
  assert.equal(normalizeUsername("abc"), "abc");
  assert.equal(normalizeUsername("a".repeat(20)), "a".repeat(20));
});

test("normalizeUsername refuses names that break the rules", () => {
  for (const bad of ["", "ab", "a".repeat(21), "chris t", "chris.t", "chrís", "../admin"]) {
    assert.equal(normalizeUsername(bad), null, `${bad} should be refused`);
  }
});

test("toCsv quotes what needs quoting", () => {
  assert.equal(toCsv([["a", 1, null]]), "a,1,\r\n");
  assert.equal(toCsv([["Hello, Goodbye"]]), '"Hello, Goodbye"\r\n');
  assert.equal(toCsv([['12" Mix']]), '"12"" Mix"\r\n');
  assert.equal(toCsv([["line\nbreak"]]), '"line\nbreak"\r\n');
});

test("toCsv stops spreadsheets running text as a formula", () => {
  assert.equal(toCsv([["=HYPERLINK(1)"]]), "'=HYPERLINK(1)\r\n");
  assert.equal(toCsv([["@SUM"]]), "'@SUM\r\n");
});

test("describeDevice names common browsers", () => {
  const chromeWindows =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
  const edge = `${chromeWindows} Edg/140.0`;
  const iphoneSafari =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
  const androidChrome = "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36";
  assert.equal(describeDevice(chromeWindows), "Chrome on Windows");
  assert.equal(describeDevice(edge), "Edge on Windows");
  assert.equal(describeDevice(iphoneSafari), "Safari on iPhone");
  assert.equal(describeDevice(androidChrome), "Chrome on Android");
  assert.equal(describeDevice(null), "Unknown device");
});
