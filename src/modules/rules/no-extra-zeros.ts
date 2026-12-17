import { defineRule } from "./rule-base";

export function removeLeadingZeros(input: string): string {
  return input
    .replace(/\b0+(\d+)/g, "$1")
    .replace(/^0-(?=\d)/, "1-");
}

export function removeLeadingZerosFromPages(input: string): string {
  // A single value in pages may be an article number whose leading zeros are significant.
  if (/^\d+$/.test(input.trim()))
    return input;
  return removeLeadingZeros(input);
}

type Field = "pages" | "issue" | "volume";

function createRule(targetItemField: Field) {
  return defineRule({
    id: `no-${targetItemField}-extra-zeros`,
    scope: "field",
    targetItemTypes: ["journalArticle"],
    targetItemField,
    apply: ({ item }) => {
      const fieldValue = String(item.getField(targetItemField));
      const newFieldValue = targetItemField === "pages"
        ? removeLeadingZerosFromPages(fieldValue)
        : removeLeadingZeros(fieldValue);
      item.setField(targetItemField, newFieldValue);
    },
  });
}

export const NoPagesExtraZeros = createRule("pages");
export const NoIssueExtraZeros = createRule("issue");
export const NoVolumeExtraZeros = createRule("volume");
