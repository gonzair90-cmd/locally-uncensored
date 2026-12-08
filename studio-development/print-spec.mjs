/** Pure, dependency-free print delivery sizing helper. No image processing. */
export function printSpec({ widthInches, heightInches, ppi = 600, sourceWidth, sourceHeight }) {
  for (const [key, value] of Object.entries({ widthInches, heightInches, ppi, sourceWidth, sourceHeight })) {
    if (!Number.isFinite(value) || value <= 0) throw new TypeError(key + ' must be a positive number');
  }
  if (!Number.isSafeInteger(sourceWidth) || !Number.isSafeInteger(sourceHeight) || !Number.isSafeInteger(ppi)) throw new TypeError('Pixel dimensions and PPI must be integers');
  const widthPixels = Math.ceil(widthInches * ppi);
  const heightPixels = Math.ceil(heightInches * ppi);
  if (!Number.isSafeInteger(widthPixels) || !Number.isSafeInteger(heightPixels)) throw new RangeError('Target dimensions too large');
  return { widthPixels, heightPixels, ppi, sourceWidth, sourceHeight,
    resolutionSufficient: sourceWidth >= widthPixels && sourceHeight >= heightPixels,
    aspectRatioMatches: Math.abs(sourceWidth / sourceHeight / (widthPixels / heightPixels) - 1) <= 0.01,
    warning: 'Pixel count alone does not certify print quality; inspect artwork, transparency, edges and RIP requirements.' };
}
