/** Subset of Zotero 11's library-view, which `zotero-types` doesn't describe yet. */
export interface LibraryView {
  tabID: string;
  loaded: boolean;
  getElement: (id: string) => Element | null;
  collectionsView: {
    selectLibrary: (libraryID: number) => Promise<boolean>;
  };
}

export function getLibraryViews(win: _ZoteroTypes.MainWindow): LibraryView[] {
  return (win.ZoteroPane?.libraryViews ?? []) as LibraryView[];
}

export function isRegularItem() {
  const items = Zotero.getActiveZoteroPane()?.getSelectedItems() ?? [];
  const isRegularItem = items.some(item => item.isRegularItem());
  return isRegularItem;
}

export function isFieldValidForItemType(field: _ZoteroTypes.Item.ItemField, itemTypeID: number): boolean;
export function isFieldValidForItemType(field: _ZoteroTypes.Item.ItemField, itemType: _ZoteroTypes.Item.ItemType): boolean;
export function isFieldValidForItemType(field: _ZoteroTypes.Item.ItemField, itemType: _ZoteroTypes.Item.ItemType | number) {
  return Zotero.ItemFields.isValidForType(
    Zotero.ItemFields.getID(field),
    typeof itemType === "number"
      ? itemType
      : Zotero.ItemTypes.getID(itemType),
  );
}

export function getUsedItemFields(item: Zotero.Item): _ZoteroTypes.Item.ItemField[] {
  return item.getUsedFields().map(Zotero.ItemFields.getName);
}
