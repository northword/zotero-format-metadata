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

/**
 * The toolbar goes above the field it belongs to, and starts at the left edge of
 * the field: the info section lays a field out as a `.meta-row` grid (label cell
 * + value cell), so the toolbar has to live in the value cell and get a line of
 * its own there, otherwise it sits at the left of the text or over the label.
 */
interface ToolbarTarget {
  container: HTMLElement;
  anchor: HTMLElement;
  /** Whether the toolbar must be given a line of its own inside a flex cell. */
  wrap: boolean;
}

export function getToolbarTarget(textarea: HTMLTextAreaElement): ToolbarTarget | null {
  const editable = textarea.closest("editable-text") as HTMLElement | null;
  if (!editable)
    return null;

  // Info section: the value cell (`.meta-data`) already starts where the
  // textarea starts, the toolbar just needs a full line above it.
  const row = editable.closest(".meta-row");
  const cell = row ? editable.parentElement as HTMLElement | null : null;
  if (cell)
    return { container: cell, anchor: editable, wrap: true };

  // Header title: the title block has no label, the toolbar goes above it.
  const title = editable.closest(".title") as HTMLElement | null;
  const titleContainer = (title?.parentElement ?? null) as HTMLElement | null;
  if (title && titleContainer)
    return { container: titleContainer, anchor: title, wrap: false };

  return null;
}
