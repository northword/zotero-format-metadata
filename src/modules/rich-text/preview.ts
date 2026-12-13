const PREVIEW_CLASS = "linter-richtext-preview";

function checkHTMLorXMLValidity(source: string): string | null {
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

function renderPreview(textarea: HTMLTextAreaElement, win: _ZoteroTypes.MainWindow): void {
  const cell = textarea.parentElement;
  if (!cell)
    return;

  let preview = cell.querySelector<HTMLDivElement>(`.${PREVIEW_CLASS}`);
  if (!preview) {
    preview = win.document.createElement("div");
    preview.className = PREVIEW_CLASS;
    Object.assign(preview.style, {
      border: "1px solid #ccc",
      padding: "6px",
      marginTop: "6px",
      whiteSpace: "pre-wrap",
      fontWeight: "normal",
      borderRadius: "5px",
    });
    cell.appendChild(preview);
  }

  const value = textarea.value;

  try {
    const errorDetails = checkHTMLorXMLValidity(value);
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
  catch {
    // Rendering is best effort: a broken value must not break editing.
  }
}

export interface Preview {
  attach: (textarea: HTMLTextAreaElement) => void;
  close: (root: Element | null) => void;
}

export function createPreview(win: _ZoteroTypes.MainWindow): Preview {
  /**
   * `editable-text` reuses its textarea for the next item, so the listeners have
   * to be removed by hand (no AbortController in the sandbox).
   */
  const listeners = new Map<HTMLTextAreaElement, () => void>();

  return {
    attach(textarea: HTMLTextAreaElement): void {
      renderPreview(textarea, win);

      if (listeners.has(textarea))
        return;

      const render = () => renderPreview(textarea, win);
      textarea.addEventListener("focus", render);
      textarea.addEventListener("input", render);
      listeners.set(textarea, render);
    },

    close(root: Element | null): void {
      if (root)
        root.querySelectorAll(`.${PREVIEW_CLASS}`).forEach((preview: Element) => preview.remove());

      listeners.forEach((render, textarea) => {
        textarea.removeEventListener("focus", render);
        textarea.removeEventListener("input", render);
      });
      listeners.clear();
    },
  };
}
