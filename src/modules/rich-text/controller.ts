import { getPref } from "../../utils/prefs";
import { getTextareaFromTarget, isTitleField } from "./field";
import { createPreview } from "./preview";
import { createToolbar } from "./toolbar";

export interface RichTextController {
  setup: () => void;
  observe: (element?: Element | null) => void;
  clean: () => void;
}

const MUTATION_OPTIONS: MutationObserverInit = {
  childList: true,
  attributes: true,
  attributeFilter: ["class"],
  subtree: true,
};

/**
 * Rich text support of one item pane: watches the title field and hands it to the
 * toolbar and the preview, which own their state and cleanup.
 */
export function createRichTextController(win: _ZoteroTypes.MainWindow): RichTextController {
  /** The item pane this controller serves: what the toolbar and preview insert lives here. */
  let root: Element | null = null;
  /** The title field the toolbar and the preview currently belong to. */
  let attached: HTMLTextAreaElement | null = null;
  let observer: MutationObserver | undefined;
  let isToolbarEnabled = false;
  let isPreviewEnabled = false;
  const toolbar = createToolbar();
  const preview = createPreview();

  /**
   * Whether the title of this pane holds the focus. The DOM is asked instead of
   * the class the observation refers to: in a batch the blur record is handled
   * before the focus record of the field that took the focus, so the classes
   * still describe the previous state.
   */
  function isTitleFocused(): boolean {
    const active = win.document.activeElement as HTMLElement | null;
    if (!active || !root?.contains(active))
      return false;

    const textarea = getTextareaFromTarget(active);
    return !!textarea && isTitleField(textarea);
  }

  /** Close the toolbar and the preview, and forget the field they belong to. */
  function close(): void {
    toolbar.close(root);
    preview.close(root);
    attached = null;
  }

  function onMutations(records: MutationRecord[]): void {
    for (const record of records) {
      if (record.type !== "attributes" || record.attributeName !== "class")
        continue;

      const element = record.target as HTMLElement;
      const textarea = getTextareaFromTarget(element);
      if (!textarea || !isTitleField(textarea))
        continue;

      if (element.classList.contains("focused")) {
        // The blur record of the field focused before is skipped when the focus
        // went to another title of the same pane, so its toolbar and preview are
        // still attached and have to be closed here.
        if (attached !== textarea) {
          close();
          attached = textarea;
        }

        if (isToolbarEnabled)
          toolbar.attach(textarea);
        if (isPreviewEnabled)
          preview.attach(textarea);
      }
      // Only close the toolbar and preview when no title field keeps the focus,
      // the observer watches a whole item details element, not a single field.
      else if (!isTitleFocused()) {
        close();
      }
    }
  }

  return {
    setup(): void {
      isToolbarEnabled = getPref("richtext.toolBar");
      isPreviewEnabled = getPref("richtext.preview");

      // If all features are disabled, do nothing
      if (!isPreviewEnabled && !isToolbarEnabled)
        return;

      // MutationObserver not a global object in Zotero's plugin sandbox,
      // So we define it here, it actually in window, but miss types.
      const MutationObserver = (win as unknown as Window & typeof globalThis).MutationObserver;
      observer = new MutationObserver(onMutations);
    },

    observe(element?: Element | null): void {
      if (!element || !observer)
        return;
      root = element;
      observer.observe(element, MUTATION_OPTIONS);
    },

    /** Clean up - on plugin shutdown. */
    clean(): void {
      observer?.disconnect();
      close();
      root = null;
    },
  };
}
