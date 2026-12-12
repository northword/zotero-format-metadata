import type { ReportInfo } from "./modules/reporter";
import type { LibraryView } from "./modules/rich-text";
import type { Arrayable } from "./utils/types";
import { checkCompat } from "./modules/compat";
import { registerExtraColumns } from "./modules/item-tree";
import { registerMenu } from "./modules/menu";
import { registerNotifier, unregisterNotifier } from "./modules/notifier";
import { registerPrefs, registerPrefsScripts } from "./modules/preference";
import { initRichTextToolBar, setHtmlTag, unloadRichTextToolBar } from "./modules/rich-text";
import { Rules } from "./modules/rules";
import { registerShortcuts } from "./modules/shortcuts";
import { closeAllDialogs } from "./utils/dialog";
import { toArray } from "./utils/general";
import { initLocale, registerMainWindowLocale, unloadLocale, unregisterMainWindowLocale } from "./utils/locale";
import { logger } from "./utils/logger";
import { getPref } from "./utils/prefs";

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

/**
 * Whether Zotero reports library views separately (Zotero 11 after 11.0-beta.6).
 * Before that, and in Zotero 10, onMainWindowLoad fires once per library view.
 */
function hasLibraryViewHooks(): boolean {
  return "notifyLibraryViewLoad" in Zotero.Plugins;
}

function getLibraryViews(win: _ZoteroTypes.MainWindow): LibraryView[] {
  return (win.ZoteroPane?.libraryViews ?? []) as LibraryView[];
}

async function onMainWindowLoad(win: _ZoteroTypes.MainWindow): Promise<void> {
  registerMainWindowLocale(win);

  if (!hasLibraryViewHooks()) {
    initRichTextToolBar(win);
    return;
  }

  // A window is loaded before any of its library views are created, so the
  // toolbar belongs to the views reported by onLibraryViewLoad(). Views that
  // already exist when the plugin is started are picked up here.
  for (const libraryView of getLibraryViews(win))
    initRichTextToolBar(win, libraryView);
}

async function onLibraryViewLoad(win: _ZoteroTypes.MainWindow, libraryView: LibraryView): Promise<void> {
  initRichTextToolBar(win, libraryView);
}

async function onLibraryViewUnload(win: _ZoteroTypes.MainWindow, libraryView: LibraryView): Promise<void> {
  unloadRichTextToolBar(win, libraryView);
}

async function onMainWindowUnload(win: _ZoteroTypes.MainWindow): Promise<void> {
  unloadRichTextToolBar(win);
  unregisterMainWindowLocale(win);
}

async function onShutdown() {
  unregisterNotifier();
  ztoolkit.unregisterAll();
  for (const win of Zotero.getMainWindows()) {
    // Plugin shutdown does not unload the windows or their library views.
    for (const libraryView of getLibraryViews(win))
      unloadRichTextToolBar(win, libraryView);
    await onMainWindowUnload(win);
  }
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
