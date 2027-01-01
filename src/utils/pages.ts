/**
 * A single token in `pages` that is likely an article number (paper id).
 * It may be all digits or mix letters and digits, e.g. `03121004`, `S000123`, `e0111`, `e25.00174`.
 * Its leading zeros are significant.
 */
export function isArticleNumber(pages: string): boolean {
  const value = pages.trim();
  if (/[-,]/.test(value))
    return false;
  // For dotted tokens, require a digit before the dot so page prefixes like `p.012` are not treated as article numbers.
  const isDotted = value.includes(".");
  const shape = isDotted ? /^[A-Z\d]*\d(?:\.\d+)+$/i : /^[A-Z\d]+$/i;
  if (!shape.test(value) || !/\d/.test(value))
    return false;
  // Mixed letter/number tokens are likely article numbers; for pure digits,
  // only longer values are treated as article numbers so short pages like `012` still get fixed.
  return /[A-Z]/i.test(value) || value.replace(/\./g, "").length > 3;
}
