import type { LibraryView } from "../../utils/zotero";
import { getString } from "../../utils/locale";
import { defineRule } from "./rule-base";

export const NoItemDuplication = defineRule({
  id: "no-item-duplication",
  scope: "item",

  async apply({ item, report, debug }) {
    // const item = Zotero.getActiveZoteroPane().getSelectedItems()[0];
    const itemID = item.id;
    const libraryID = item.libraryID;

    // @ts-expect-error miss types for `Zotero.Duplicates`
    const duplicates = new Zotero.Duplicates(libraryID);
    // debug("Zotero.Duplicates", duplicates);

    const search = (await duplicates.getSearchObject()) as Zotero.Search;
    // debug("d.getSearchObject", search);

    const searchResult = await search.search();
    // debug(searchResult);

    if (searchResult.includes(itemID)) {
      report({
        level: "error",
        message: getString("rule-no-item-duplication-report-message"),
        action: {
          label: getString("rule-no-item-duplication-report-action"),
          callback: async () => {
            const mainWindow = Zotero.getMainWindow();
            if (!mainWindow)
              return;

            // Un-minimize if minimized
            if (mainWindow.windowState === mainWindow.STATE_MINIMIZED)
              mainWindow.restore();

            // Focus the main window
            mainWindow.focus();

            // Find a loaded library view that can show the item's library, opening
            // a library tab if the window doesn't have one.
            const tabs = mainWindow.Zotero_Tabs as typeof mainWindow.Zotero_Tabs & { selectLibraryTab: () => void };
            const pane = mainWindow.ZoteroPane;
            let libraryView = pane.getLibraryViewForLibrary(item.libraryID) as LibraryView | null;
            if (!libraryView?.loaded) {
              tabs.selectLibraryTab();
              libraryView = await pane.waitForLibraryView(tabs.selectedID) as LibraryView | null;
            }
            if (!libraryView)
              return;

            // Switch the library view to the item's library before showing duplicates,
            // because the selected library tab may be showing another library.
            tabs.select(libraryView.tabID);
            await libraryView.collectionsView.selectLibrary(item.libraryID);

            // Focus to 'duplicates' collection
            pane.setVirtual(item.libraryID, "duplicates", true, true);
          },
        },
      });
      // await duplicationDialog.showDialog(item);
    }
    else {
      debug("No duplicates found");
    }
  },
});
