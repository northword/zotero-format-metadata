/**
 * A single token in `pages` that is likely an article number (paper id).
 * It may be all digits or mix letters and digits, e.g. `03121004`, `S000123`, `e0111`.
 * Its leading zeros are significant.
 */
export function isArticleNumber(pages: string): boolean {
  const value = pages.trim();
  if (/[-,]/.test(value))
    return false;
  if (!/^[A-Za-z\d]+$/.test(value) || !/\d/.test(value))
    return false;
  // Mixed letter/number tokens are likely article numbers; for pure digits,
  // only longer values are treated as article numbers so short pages like `012` still get fixed.
  return /[A-Za-z]/.test(value) || value.length > 3;
}
