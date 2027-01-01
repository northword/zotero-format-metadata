import { removeHtmlTag } from "../../utils/str";

/**
 * Get the selected text and replace it with text with or without HTML tags depending on the operation.
 * @param tag sub | sup | b | i
 *
 * @see https://stackoverflow.com/questions/31036076/how-to-replace-selected-text-in-a-textarea-with-javascript
 */
export function setHtmlTag(tag: string, win: Window, attribute?: string, value?: string): void {
  const textarea = win.document.activeElement as HTMLTextAreaElement;
  if (!textarea || textarea.selectionStart == null || textarea.selectionEnd == null)
    return;

  const { selectionStart: start, selectionEnd: end, value: text } = textarea;
  const selected = text.slice(start, end);

  const attributeText = attribute
    ? ` ${attribute}="${value}"`
    : "";
  const selectedText = selected.startsWith(`<${tag}`)
    ? removeHtmlTag(selected)
    : `<${tag}${attributeText}>${selected}</${tag}>`;

  textarea.setRangeText(selectedText);

  // The changes of content may cause the height of textarea to change
  textarea.style.height = "auto";

  // Dispatch input event to trigger any listeners
  // Zotero not expose Event as global vars, so we define it here
  const Event = win.Event;
  const inputEvent = new Event("input", { bubbles: true });
  textarea.dispatchEvent(inputEvent);

  textarea.focus();
}
