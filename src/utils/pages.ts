/**
 * A single number longer than 3 digits in `pages` is likely an article number (paper id).
 * Its leading zeros are significant, e.g. `03121004`.
 */
export function isArticleNumber(pages: string): boolean {
  return /^\d+$/.test(pages) && pages.length > 3;
}
