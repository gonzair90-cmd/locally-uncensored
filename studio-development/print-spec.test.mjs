import { test } from 'node:test';
import assert from 'node:assert/strict';
import { printSpec } from './print-spec.mjs';
test('10 x 12 inches at 600 PPI requires 6000 x 7200 pixels', () => {
  const r = printSpec({ widthInches: 10, heightInches: 12, sourceWidth: 6000, sourceHeight: 7200 });
  assert.equal(r.widthPixels, 6000);
  assert.equal(r.heightPixels, 7200);
  assert.equal(r.resolutionSufficient, true);
  assert.equal(r.aspectRatioMatches, true);
});
test('low-resolution source is flagged instead of falsely called print-ready', () => {
  assert.equal(printSpec({ widthInches: 10, heightInches: 10, sourceWidth: 1024, sourceHeight: 1024 }).resolutionSufficient, false);
});
test('aspect ratio mismatch and invalid dimensions', () => {
  assert.equal(printSpec({ widthInches: 10, heightInches: 10, sourceWidth: 6000, sourceHeight: 4000 }).aspectRatioMatches, false);
  assert.throws(() => printSpec({ widthInches: 0, heightInches: 10, sourceWidth: 1, sourceHeight: 1 }), TypeError);
});
