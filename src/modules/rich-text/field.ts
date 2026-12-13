export function getTextareaFromTarget(target: HTMLElement): HTMLTextAreaElement | null {
  if (target.nodeName === "editable-text")
    return target.querySelector("textarea");
  if (target.nodeName === "textarea")
    return target as HTMLTextAreaElement;
  return null;
}

/**
 * In Zotero 11 the title is editable in two places: the header title
 * (`item-pane-header .title`) and the `Title` row of the info section
 * (`info-box` renders every field as a `.meta-row`). Rich text only applies to
 * the title, so the other fields of the info section must stay untouched.
 */
export function isTitleField(textarea: HTMLTextAreaElement): boolean {
  const editable = textarea.closest("editable-text");
  if (!editable)
    return false;

  if (editable.closest("item-pane-header"))
    return true;

  // The info section also renders non-schema fields such as `addedBy` and
  // `lastModifiedBy`, which `isFieldOfBase` rejects by throwing.
  const fieldName = editable.getAttribute("fieldname");
  return !!fieldName
    && !!Zotero.ItemFields.getID(fieldName)
    && Zotero.ItemFields.isFieldOfBase(fieldName, "title");
}
