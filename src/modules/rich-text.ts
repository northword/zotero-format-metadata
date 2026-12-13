import type { FluentMessageId } from "../../typings/i10n";
import type { LibraryView } from "../utils/zotero";
import { getString } from "../utils/locale";
import { getPref } from "../utils/prefs";
import { removeHtmlTag } from "../utils/str";

const TOOLBAR_CLASS = "linter-richtext-toolbar";
const PREVIEW_CLASS = "linter-richtext-preview";
const BUTTON_ICON_SIZE = 16;

interface ButtonConfig {
  name: string;
  i18nName: FluentMessageId;
  hookName: string;
  icon: string;
}

const BUTTONS: ButtonConfig[] = [
  {
    name: "Subscript",
    i18nName: "subscript",
    hookName: "subscript",
    icon: `<svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" data-darkreader-inline-fill="" width="${BUTTON_ICON_SIZE}" height="${BUTTON_ICON_SIZE}"><path d="M755.809524 109.714286V243.809524h-73.142857V182.857143h-207.238096V828.952381H536.380952v24.380952c0 17.773714 4.754286 34.450286 13.068191 48.786286L316.952381 902.095238v-73.142857h85.333333V182.857143h-219.428571V243.809524h-73.142857V109.714286H755.809524zM877.714286 560.761905a48.761905 48.761905 0 0 1 48.761904 48.761905v243.809523a48.761905 48.761905 0 0 1-48.761904 48.761905H633.904762a48.761905 48.761905 0 0 1-48.761905-48.761905V609.52381a48.761905 48.761905 0 0 1 48.761905-48.761905h243.809524z m-24.380953 73.142857h-195.047619v195.047619h195.047619v-195.047619z"></path></svg>`,
  },
  {
    name: "Supscript",
    i18nName: "supscript",
    hookName: "supscript",
    icon: `<svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" data-darkreader-inline-fill="" width="${BUTTON_ICON_SIZE}" height="${BUTTON_ICON_SIZE}"><path d="M755.809524 121.904762v134.095238h-73.142857V195.047619h-207.238096v646.095238H560.761905v73.142857H316.952381v-73.142857h85.333333V195.047619h-219.428571v60.952381h-73.142857V121.904762H755.809524z m121.904762 182.857143a48.761905 48.761905 0 0 1 48.761904 48.761905v243.809523a48.761905 48.761905 0 0 1-48.761904 48.761905H633.904762a48.761905 48.761905 0 0 1-48.761905-48.761905v-243.809523a48.761905 48.761905 0 0 1 48.761905-48.761905h243.809524z m-24.380953 73.142857h-195.047619v195.047619h195.047619v-195.047619z"></path></svg>`,
  },
  {
    name: "Bold",
    i18nName: "bold",
    hookName: "bold",
    icon: `<svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" data-darkreader-inline-fill="" width="${BUTTON_ICON_SIZE}" height="${BUTTON_ICON_SIZE}"><path d="M195.047619 914.285714v-73.142857h73.142857v-658.285714H195.047619v-73.142857h438.857143v1.340952c102.521905 11.337143 182.857143 93.208381 182.857143 193.706667 0 62.902857-31.451429 118.491429-80.11581 154.087619 76.873143 41.910857 128.877714 120.783238 128.877715 211.626666 0 127.24419-102.009905 231.033905-231.594667 242.712381L633.904762 914.285714H195.047619z m414.476191-414.47619H341.333333v341.333333h268.190477c101.424762 0 182.857143-76.897524 182.857142-170.666667s-81.432381-170.666667-182.857142-170.666666z m0-316.952381H341.333333v243.809524h268.190477l5.558857-0.097524c72.021333-2.681905 128.536381-56.783238 128.536381-121.807238 0-66.706286-59.465143-121.904762-134.095238-121.904762z"></path></svg>`,
  },
  {
    name: "Italic",
    i18nName: "italic",
    hookName: "italic",
    icon: `<svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" data-darkreader-inline-fill="" width="${BUTTON_ICON_SIZE}" height="${BUTTON_ICON_SIZE}"><path d="M764 200a4 4 0 0 0 4-4v-64a4 4 0 0 0-4-4H452a4 4 0 0 0-4 4v64a4 4 0 0 0 4 4h98.4L408.2 824H292a4 4 0 0 0-4 4v64a4 4 0 0 0 4 4h312a4 4 0 0 0 4-4v-64a4 4 0 0 0-4-4H488.2l142.2-624z"></path></svg>`,
  },
  {
    name: "No Case",
    i18nName: "no-case",
    hookName: "nocase",
    icon: `<svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="${BUTTON_ICON_SIZE}" height="${BUTTON_ICON_SIZE}"><path d="M361.411765 356.894118h60.235294v120.470588H361.411765v-60.235294H240.941176v481.882353h60.235295v60.235294H120.470588v-60.235294h60.235294v-481.882353H60.235294v60.235294H0v-120.470588h361.411765zM963.764706 120.470588H361.411765v155.226353h60.235294V180.705882h240.941176v722.82353h-60.235294v60.235294h180.705883v-60.235294h-60.235295V180.705882h240.941177v94.991059h60.235294V120.470588h-60.235294z"></path></svg>`,
  },
  {
    name: "Small Caps",
    i18nName: "small-caps",
    hookName: "small-caps",
    icon: `<svg t="1715086915579" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="31298" data-darkreader-inline-fill="" width="${BUTTON_ICON_SIZE}" height="${BUTTON_ICON_SIZE}"><path d="M732.493 180.604l8.469 199.035h-25.308q-16.938-97.22-50.617-124.931c-19.662-18.474-60.546-27.76-122.368-27.76h-59.085v606.393q0 64.867 16.84 83.291c14.015 12.382 43.607 20.07 88.578 23.166v23.166H272.538v-23.302q67.456-4.482 84.394-27.76c11.143-9.286 16.839-40.042 16.839-92.577V226.837h-58.986q-92.863 0-122.368 27.76c-22.585 18.473-39.424 60.224-50.617 124.93h-25.308l8.47-199.035h607.53z" p-id="31299"></path><path d="M987.927 534.893l4.668 111.051h-14.103c-6.327-36.204-15.675-59.37-28.23-69.721q-16.505-15.54-68.335-15.477h-33.01v338.366c0 24.132 3.12 39.622 9.448 46.555 7.887 6.946 24.342 11.218 49.452 12.914v12.914H731.23v-12.901c25.11-1.709 40.785-6.835 47.112-15.477 6.191-5.126 9.447-22.287 9.447-51.681V560.783h-32.997q-51.842 0-68.334 15.477-18.833 15.539-28.23 69.721h-14.116l4.668-111.051z" p-id="31300"></path></svg>`,
  },
];

function getTextareaFromTarget(target: HTMLElement): HTMLTextAreaElement | null {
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
function isTitleField(textarea: HTMLTextAreaElement): boolean {
  const editable = textarea.closest("editable-text");
  if (!editable)
    return false;

  if (editable.closest("item-pane-header"))
    return true;

  const fieldName = editable.getAttribute("fieldname");
  return !!fieldName && Zotero.ItemFields.isFieldOfBase(fieldName, "title");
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

function getToolbarTarget(textarea: HTMLTextAreaElement): ToolbarTarget | null {
  const editable = textarea.closest("editable-text") as HTMLElement | null;
  if (!editable)
    return null;

  // Info section: the value cell (`.meta-data`) already starts where the
  // textarea starts, the toolbar just needs a full line above it.
  const cell = editable.parentElement as HTMLElement | null;
  if (cell && editable.closest(".meta-row"))
    return { container: cell, anchor: editable, wrap: true };

  // Header title: the title block has no label, the toolbar goes above it.
  const title = editable.closest(".title") as HTMLElement | null;
  const titleContainer = title?.parentElement as HTMLElement | undefined;
  if (title && titleContainer)
    return { container: titleContainer, anchor: title, wrap: false };

  return null;
}

/** -------------------- BUTTON MODULE -------------------- */
class ButtonManager {
  private toolbars = new Set<HTMLDivElement>();
  /** Value cells whose flex line the toolbar was wrapped on, restored on close. */
  private wrappedCells = new Set<HTMLElement>();

  constructor(private window: Window) {}

  createToolbar(): HTMLDivElement {
    const document = this.window.document;
    const toolbarDiv = document.createElement("div");
    toolbarDiv.className = TOOLBAR_CLASS;
    Object.assign(toolbarDiv.style, {
      display: "flex",
      alignItems: "center",
      boxSizing: "border-box",
    });

    BUTTONS.forEach((btn) => {
      const button = this.createToolbarButton(btn);
      toolbarDiv.appendChild(button);
    });

    return toolbarDiv;
  }

  private createToolbarButton(btn: ButtonConfig): HTMLElement {
    const document = this.window.document;
    const button = document.createElement("toolbarbutton");

    button.id = `linter-richtext-${btn.hookName}-btn`;
    button.className = "zotero-tb-button";
    Object.assign(button.style, {
      fill: "currentColor",
      stroke: "currentColor",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    });
    button.setAttribute("title", getString(btn.i18nName));

    const image = document.createElement("image");
    image.className = "toolbarbutton-icon";
    image.innerHTML = btn.icon;

    const label = document.createElement("label");
    label.className = "toolbarbutton-text";

    button.append(image, label);

    button.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      addon.hooks.onShortcuts(btn.hookName, this.window);
    });

    return button;
  }

  attachToolbar(textarea: HTMLTextAreaElement): void {
    const target = getToolbarTarget(textarea);
    if (!target || target.container.querySelector(`.${TOOLBAR_CLASS}`))
      return;

    const { container, anchor, wrap } = target;
    const bar = this.createToolbar();
    bar.style.width = "100%";

    // A value cell is a flex line holding the textarea (and its menu button),
    // wrap it so the toolbar takes the first line on its own, aligned with the
    // textarea below.
    if (wrap) {
      bar.style.flex = "0 0 100%";
      container.style.flexWrap = "wrap";
      this.wrappedCells.add(container);
    }

    container.insertBefore(bar, anchor);
    this.toolbars.add(bar);
  }

  close(): void {
    this.toolbars.forEach(toolbar => toolbar.remove());
    this.toolbars.clear();

    this.wrappedCells.forEach(cell => cell.style.removeProperty("flex-wrap"));
    this.wrappedCells.clear();
  }
}

/** -------------------- PREVIEW MODULE -------------------- */
class PreviewManager {
  private listeners = new Map<HTMLTextAreaElement, { focus: () => void; input: () => void }>();
  private previews = new Set<HTMLDivElement>();

  constructor(private window: Window) {}

  attachPreview(textarea: HTMLTextAreaElement): void {
    this.updatePreview(textarea);

    if (this.listeners.has(textarea))
      return;

    const focusListener = () => this.updatePreview(textarea);
    const inputListener = () => this.updatePreview(textarea);

    textarea.addEventListener("focus", focusListener);
    textarea.addEventListener("input", inputListener);

    this.listeners.set(textarea, { focus: focusListener, input: inputListener });
  }

  private ensurePreview(textarea: HTMLTextAreaElement): HTMLDivElement {
    let preview = textarea.parentElement?.querySelector<HTMLDivElement>(`.${PREVIEW_CLASS}`);
    if (!preview && textarea.parentElement) {
      preview = this.window.document.createElement("div");
      preview.className = PREVIEW_CLASS;
      Object.assign(preview.style, {
        border: "1px solid #ccc",
        padding: "6px",
        marginTop: "6px",
        whiteSpace: "pre-wrap",
        fontWeight: "normal",
        borderRadius: "5px",
      });
      textarea.parentElement.appendChild(preview);
      this.previews.add(preview);
    }
    return preview!;
  }

  updatePreview(textarea: HTMLTextAreaElement): void {
    const preview = this.ensurePreview(textarea);
    const value = textarea.value;

    try {
      const errorDetails = this.checkHTMLorXMLValidity(value);
      if (errorDetails) {
        // We should use textContent instead of innerHTML,
        // because tags in errorDetails will break the preview,
        // even we excape the errorDetails.
        preview.textContent = `Preview failed! Please check html tags in your title. \n${errorDetails}`;
      }
      else {
        preview.innerHTML = value || "Title";
      }
    }
    catch {}
  }

  checkHTMLorXMLValidity(source: string): string | null {
    // Should wrap the source with a root tag, because DOMParser
    // will throw error if the xml doesn't have a root tag.
    const wrapped = `<root>${source}</root>`;
    const parser = new DOMParser();
    const doc = parser.parseFromString(wrapped, "application/xml");
    const errorNode = doc.querySelector("parsererror");
    if (errorNode) {
      /**
       * Example of errorNode.textContent:
       *
       * "XML Parsing Error: mismatched tag. Expected: </sub>.
       * Location: moz-nullprincipal:{0cfb54c0-6fe2-48bb-963b-db92e9a2ce31}
       * Line Number 1, Column 115:<root>Enhancing performance of Co/CeO<sub>2</sub> catalyst by Sr doping for catalytic combustion of toluene<sub></root>
       * ------------------------------------------------------------------------------------------------------------------^"
       *
       * We only need the first line of errorDetails.
       */
      return errorNode.textContent?.split("\n")[0] || "Unknown parsing error";
    }
    return null;
  }

  close(): void {
    this.previews.forEach(preview => preview.remove());
    this.previews.clear();

    this.listeners.forEach((listener, textarea) => {
      textarea.removeEventListener("focus", listener.focus);
      textarea.removeEventListener("input", listener.input);
    });

    this.listeners.clear();
  }
}

/** -------------------- CONTROLLER -------------------- */
class RichTextController {
  private observer?: MutationObserver;
  private buttonManager?: ButtonManager;
  private previewManager?: PreviewManager;
  private attached = new Set<HTMLTextAreaElement>();

  private mutationOptions: MutationObserverInit = {
    childList: true,
    attributes: true,
    attributeFilter: ["class"],
    subtree: true,
  };

  constructor(private window: _ZoteroTypes.MainWindow) {}

  setup(): void {
    const isEnableToolBar = getPref("richtext.toolBar");
    const isEnablePreview = getPref("richtext.preview");

    // If all features are disabled, do nothing
    if (!isEnablePreview && !isEnableToolBar)
      return;

    if (isEnableToolBar)
      this.buttonManager = new ButtonManager(this.window);
    if (isEnablePreview)
      this.previewManager = new PreviewManager(this.window);

    // MutationObserver not a global object in Zotero's plugin sandbox,
    // So we define it here, it actually in window, but miss types.
    const MutationObserver = (this.window as unknown as Window & typeof globalThis).MutationObserver;
    this.observer = new MutationObserver(this.onMutations.bind(this));
  }

  observe(element?: Element | null): void {
    if (!element || !this.observer)
      return;
    this.observer.observe(element, this.mutationOptions);
  }

  private onMutations(records: MutationRecord[]): void {
    for (const record of records) {
      if (record.type !== "attributes" || record.attributeName !== "class")
        continue;

      const target = record.target as HTMLElement;
      const textarea = getTextareaFromTarget(target);
      if (!textarea || !isTitleField(textarea))
        continue;

      if (target.classList.contains("focused")) {
        this.attached.add(textarea);
        this.buttonManager?.attachToolbar(textarea);
        this.previewManager?.attachPreview(textarea);
      }
      // Only close the toolbar and preview when no title field keeps the focus,
      // the observer watches a whole item details element, not a single field.
      else if (this.attached.delete(textarea)) {
        const stillFocused = [...this.attached]
          .some(item => item.closest("editable-text")?.classList.contains("focused"));
        if (!stillFocused)
          this.close();
      }
    }
  }

  /** Close all toolbar and preview - on blur. */
  close(): void {
    this.buttonManager?.close();
    this.previewManager?.close();
  }

  /** Clean up - on plugin shutdown. */
  clean(): void {
    this.observer?.disconnect();
    this.attached.clear();
    this.close();
  }
}

const toolBars = new WeakMap<LibraryView, RichTextController>();
const contextPanes = new WeakMap<_ZoteroTypes.MainWindow, RichTextController>();

/**
 * Register a controller for `key`, deduping via `registry`. On setup failure the
 * entry is removed so a later hook can retry. `getTarget` supplies the element the
 * controller observes — the only per-call-site difference.
 */
function register<K extends object>(
  registry: WeakMap<K, RichTextController>,
  key: K,
  win: _ZoteroTypes.MainWindow,
  getTarget: () => Element | null | undefined,
): void {
  if (registry.has(key))
    return;

  const controller = new RichTextController(win);
  registry.set(key, controller);
  try {
    controller.setup();
    controller.observe(getTarget());
  }
  catch (error) {
    registry.delete(key);
    throw error;
  }
}

function unregister<K extends object>(
  registry: WeakMap<K, RichTextController>,
  key: K,
): void {
  registry.get(key)?.clean();
  registry.delete(key);
}

export function initRichTextItemPane(win: _ZoteroTypes.MainWindow, libraryView: LibraryView): void {
  register(toolBars, libraryView, win, () => {
    const itemPane = libraryView.getElement("zotero-item-pane") as any;
    // Observe the whole item details, the title is editable in the header and
    // in the info section, the latter lives next to the header.
    return itemPane?._itemDetails;
  });
}

export function unloadRichTextItemPane(libraryView: LibraryView): void {
  unregister(toolBars, libraryView);
}

export function initRichTextContextPane(win: _ZoteroTypes.MainWindow): void {
  register(contextPanes, win, win, () => {
    return win.ZoteroContextPane?.context?._itemPaneDeck as Element | null;
  });
}

export function unloadRichTextContextPane(win: _ZoteroTypes.MainWindow): void {
  unregister(contextPanes, win);
}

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
  let selectedText = text.slice(start, end);

  const attributeText = attribute ? ` ${attribute}="${value}"` : "";
  selectedText = selectedText.startsWith(`<${tag}`)
    ? removeHtmlTag(selectedText)
    : `<${tag}${attributeText}>${selectedText}</${tag}>`;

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
