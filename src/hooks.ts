import type { ReportInfo } from "./modules/reporter";
import type { Arrayable } from "./utils/types";
import type { LibraryView } from "./utils/zotero";
import { checkCompat } from "./modules/compat";
import { registerExtraColumns } from "./modules/item-tree";
import { registerMenu } from "./modules/menu";
import { registerNotifier, unregisterNotifier } from "./modules/notifier";
import { registerPrefs, registerPrefsScripts } from "./modules/preference";
import { initRichTextContextPane, initRichTextItemPane, setHtmlTag, unloadRichTextContextPane, unloadRichTextItemPane } from "./modules/rich-text";
import { Rules } from "./modules/rules";
import { registerShortcuts } from "./modules/shortcuts";
import { closeAllDialogs } from "./utils/dialog";
import { toArray } from "./utils/general";
import { initLocale, registerMainWindowLocale, unloadLocale, unregisterMainWindowLocale } from "./utils/locale";
import { logger } from "./utils/logger";
import { getPref } from "./utils/prefs";
import { getLibraryViews } from "./utils/zotero";

async function onStartup() {
  await Promise.all([Zotero.initializationPromise, Zotero.unlockPromise, Zotero.uiReadyPromise]);
  initLocale();
  registerPrefs();
  registerNotifier();
  registerMenu();
  registerExtraColumns();
  registerShortcuts();

  await Promise.all(Zotero.getMainWindows().map(onMainWindowLoad));
  await checkCompat();
}

async function onMainWindowLoad(win: _ZoteroTypes.MainWindow): Promise<void> {
  registerMainWindowLocale(win);
  initRichTextContextPane(win);

  // Replay for views that loaded before the plugin started; Zotero won't re-fire their hooks.
  for (const libraryView of getLibraryViews(win)) {
    if (libraryView.loaded)
      await onLibraryViewLoad(win, libraryView);
  }
}

async function onLibraryViewLoad(win: _ZoteroTypes.MainWindow, libraryView: LibraryView): Promise<void> {
  initRichTextItemPane(win, libraryView);
}

async function onLibraryViewUnload(win: _ZoteroTypes.MainWindow, libraryView: LibraryView): Promise<void> {
  unloadRichTextItemPane(libraryView);
}

async function onMainWindowUnload(win: _ZoteroTypes.MainWindow): Promise<void> {
  for (const libraryView of getLibraryViews(win))
    await onLibraryViewUnload(win, libraryView);
  unloadRichTextContextPane(win);
  unregisterMainWindowLocale(win);
}

async function onShutdown() {
  unregisterNotifier();
  ztoolkit.unregisterAll();
  await Promise.all(Zotero.getMainWindows().map(onMainWindowUnload));
  closeAllDialogs();
  unloadLocale();
  // Remove addon object
  addon.data.alive = false;
  // @ts-expect-error - Plugin instance is not typed
  delete Zotero[addon.data.config.addonInstance];
}

async function onNotify(
  event: string,
  type: string,
  ids: Array<string | number>,
  extraData: { [key: string]: unknown },
) {
  logger.debug("notify", event, type, ids, extraData);

  // Skip if disabled add on lint
  if (!getPref("lint.onAdded"))
    return;

  // We only process the add item event
  if (event !== "add" || type !== "item")
    return;

  // Skip synced item
  if (extraData.skipAutoSync)
    return;

  // Wait a short time to allow other plugins' changes to be saved
  // Use hidden pref `lint.delayOnAdded` but enforce a minimum of 500ms
  const delay = Math.max(500, getPref("lint.delayOnAdded"));
  await Zotero.Promise.delay(delay);

  const items = Zotero.Items.get(ids as number[]).filter(
    (item) => {
      // skip attachment
      if (!item.isRegularItem())
        return false;

      // skip feed item
      if (item.isFeedItem)
        return false;

      // skip new empty item
      if (!item.getField("title"))
        return false;

      // skip group item
      // @ts-expect-error libraryID is got from item, so get() will never return false
      if (Zotero.Libraries.get(item.libraryID)._libraryType === "group" && !getPref("lint.onGroup"))
        return false;

      return true;
    },
  );

  if (items.length !== 0) {
    await addon.hooks.onLintInBatch("standard", items);
  }

  logger.debug("notify end for", event, type, ids, extraData);
}

async function onPrefsEvent(type: string, data: { [key: string]: never }) {
  switch (type) {
    case "load":
      registerPrefsScripts(data.window);
      break;
    default:
  }
}

function onShortcuts(type: string, win: Window) {
  switch (type) {
    case "subscript":
      setHtmlTag("sub", win);
      break;
    case "supscript":
      setHtmlTag("sup", win);
      break;
    case "bold":
      setHtmlTag("b", win);
      break;
    case "italic":
      setHtmlTag("i", win);
      break;
    case "nocase":
      setHtmlTag("span", win, "class", "nocase");
      break;
    case "small-caps":
      setHtmlTag("span", win, "style", "font-variant:small-caps;");
      break;
    case "confliction":
      break;
    default:
      break;
  }
}

/**
 * 分发批量执行某函数的任务
 * @param ruleIDs 批量处理任务的类别，决定调用的函数
 * @param items 需要批量处理的 Zotero.Item[]
 * @param options 批量执行的选项
 * @param options.silent 不显示进度窗口和结果窗口
 * @returns 本次批量处理的记录，即结果窗口中显示的条目
 */
async function onLintInBatch(
  ruleIDs: Arrayable<ID | "standard">,
  items: Zotero.Item[],
  options: { silent?: boolean } = {},
): Promise<ReportInfo[]> {
  items = items.filter(item => item.isRegularItem());

  const rules = toArray(ruleIDs).map(id =>
    id === "standard"
      ? Rules.getEnabledStandard()
      : Rules.getByID(id)!,
  ).flat();

  if (rules.length === 0 || items.length === 0)
    return [];

  const tasks = { items, rules };
  return await addon.runner.add({ ...tasks, silent: options.silent });
}

/**
 * @deprecated use onLintInBatch instead.
 */
const onUpdateInBatch = onLintInBatch;

export default {
  onStartup,
  onMainWindowLoad,
  onMainWindowUnload,
  onLibraryViewLoad,
  onLibraryViewUnload,
  onShutdown,
  onNotify,
  onPrefsEvent,
  onShortcuts,
  onLintInBatch,
  onUpdateInBatch,
};
