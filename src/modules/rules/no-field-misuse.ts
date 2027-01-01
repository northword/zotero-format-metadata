import { getUsedItemFields } from "../../utils/zotero";
import { defineRule } from "./rule-base";

/**
 * Some plugins use starand fields to store other data,
 * for example, Zotero One uses `shortTitle` to store the translated title,
 * and use `libraryCatalog` to store journal ranks, `callNumber` for IFs.
 * It's very bad, we should clean those fields.
 *
 * @see https://github.com/northword/zotero-format-metadata/issues/49
 * @see https://gitee.com/zotero-chinese/zotero-chinese/issues/I6W1QY
 */
export const NoFieldMisuse = defineRule({
  id: "no-field-misuse",
  scope: "item",
  apply({ item, debug }) {
    const fields = getUsedItemFields(item);

    for (const field of fields) {
      const value = item.getField(field);

      if (value === "")
        continue;

      if (field === "extra")
        continue;

      let cleaned = value;

      switch (field) {
        // Some plugins use shortTitle to store the translated title
        // e.g. Zotero One (by qingning), Translate (old version)
        case "shortTitle":
          if (
            hasEmoji(value)
            || !item.getField("title").startsWith(value.split(" ")[0])
          ) {
            cleaned = "";
          }

          break;

        case "series":
        case "seriesNumber":
        case "seriesText":
        case "seriesTitle":
          if (
            hasEmoji(value)
            || isIndexingLabel(value)
          ) {
            cleaned = "";
          }

          break;

        case "archive":
        case "archiveLocation":
        case "archiveID":
        case "rights":
        case "callNumber":
        case "libraryCatalog":
          if (
            hasEmoji(value)
            // Q1
            || /^[A-Z]\d$/.test(value)
            // 31 citations
            || /^\d+\s+citation/.test(value)
            // 工程技术 2 区
            || /\d区$/.test(value)
            // 0.75 (SQ3)
            // 69.504
            || /^\d+\.\d+/.test(value)
            // 北大核心 / 南大核心 / CSCD 核心库
            || /核心/.test(value)
          ) {
            cleaned = "";
            break;
          }

          break;

        case "abstractNote":
          if (value.match("摘要翻译")) {
            cleaned = value.replace(/【?摘要翻译[\s\S]*$/, "").trim();
          }
          break;

        default:
          break;
      }

      if (cleaned !== value) {
        debug(`Field '${field}' was cleaned from '${value}' to '${cleaned}'`);
        item.setField(field, cleaned);
      }
    }
  },
});

export function isIndexingLabel(str: string): boolean {
  const value = str.trim();
  // Some plugins store indexing labels or SCI partitions in series fields, e.g. `SCI 一区`.
  // Match SCI as a standalone token so valid series names like `Computer Science` are preserved.
  return /^EI$/i.test(value) || /\bSCI\b/i.test(value);
}

function hasEmoji(str: string): boolean {
  return !!str.match(/\p{Extended_Pictographic}/u);
}
