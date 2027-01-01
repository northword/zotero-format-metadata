import type { LibraryView } from "../../utils/zotero";
import type { RichTextController } from "./controller";
import { createRichTextController } from "./controller";

const itemPanes = new WeakMap<LibraryView, RichTextController>();
const contextPanes = new WeakMap<_ZoteroTypes.MainWindow, RichTextController>();

/**
 * Register a controller for `key`, deduping via `registry`. A missing target or a
 * setup failure leaves no entry behind, so a later hook can retry. `getTarget`
 * supplies the element the controller observes — the only per-call-site difference.
 */
function register<K extends object>(
  registry: WeakMap<K, RichTextController>,
  key: K,
  win: _ZoteroTypes.MainWindow,
  getTarget: () => Element | null | undefined,
): void {
  if (registry.has(key))
    return;

  const target = getTarget();
  if (!target)
    return;

  const controller = createRichTextController(win);
  registry.set(key, controller);
  try {
    controller.setup();
    controller.observe(target);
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
  register(itemPanes, libraryView, win, () => {
    const itemPane = libraryView.getElement("zotero-item-pane") as any;
    // Observe the whole item details, the title is editable in the header and
    // in the info section, the latter lives next to the header.
    return itemPane?._itemDetails;
  });
}

export function unloadRichTextItemPane(libraryView: LibraryView): void {
  unregister(itemPanes, libraryView);
}

export function initRichTextContextPane(win: _ZoteroTypes.MainWindow): void {
  register(contextPanes, win, win, () => win.ZoteroContextPane?.context?._itemPaneDeck as Element | null);
}

export function unloadRichTextContextPane(win: _ZoteroTypes.MainWindow): void {
  unregister(contextPanes, win);
}

export { setHtmlTag } from "./editor";
