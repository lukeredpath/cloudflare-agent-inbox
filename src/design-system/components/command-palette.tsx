import type { ComponentChildren } from "preact";
import { useState } from "preact/hooks";
import { Icon } from "./icon.tsx";
import { Modal } from "./modal.tsx";

export interface PaletteItem {
  label: string;
  /** Shown on the right, and matched by the search too ("Screen", "Action", ...). */
  kind: string;
  /** Set the label in the monospace face (identifiers, slugs). */
  mono?: boolean;
  run: () => void;
}

/** The top-bar button that opens the palette. */
export function PaletteButton({ onClick, text = "Go to…", shortcut = "⌘K" }: { onClick: () => void; text?: string; shortcut?: string }) {
  return (
    <button class="palette-btn" type="button" aria-label="Open command palette" onClick={onClick}>
      <Icon name="search" />
      <span>{text}</span>
      <kbd>{shortcut}</kbd>
    </button>
  );
}

/** A filterable list of things to go to or do, driven by the keyboard. Shows the first 12 matches. */
export function CommandPalette({
  items,
  onClose,
  placeholder = "Go to…",
  note,
}: {
  items: PaletteItem[];
  onClose: () => void;
  placeholder?: string;
  /** An extra line in the footer. */
  note?: ComponentChildren;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);

  const q = query.trim().toLowerCase();
  const shown = items.filter((i) => !q || i.label.toLowerCase().includes(q) || i.kind.toLowerCase().includes(q)).slice(0, 12);
  const index = Math.min(selected, Math.max(0, shown.length - 1));

  const go = (item: PaletteItem | undefined) => {
    if (!item) return;
    onClose();
    item.run();
  };

  return (
    <Modal class="pal" label="Command palette" onClose={onClose} dismissOnBackdrop>
      <label class="sr" for="pal-q">
        Go to
      </label>
      <input
        id="pal-q"
        placeholder={placeholder}
        autocomplete="off"
        role="combobox"
        aria-controls="pal-list"
        aria-expanded="true"
        aria-activedescendant={shown.length ? `po-${index}` : undefined}
        value={query}
        onInput={(e) => {
          setQuery(e.currentTarget.value);
          setSelected(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelected(Math.min(index + 1, shown.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelected(Math.max(index - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            go(shown[index]);
          }
        }}
      />
      <ul id="pal-list" role="listbox">
        {shown.length ? (
          shown.map((item, n) => (
            <li key={`${item.kind}-${item.label}`} role="option" id={`po-${n}`} aria-selected={n === index} onClick={() => go(item)}>
              {item.mono ? <span class="mono">{item.label}</span> : item.label}
              <span class="k">{item.kind}</span>
            </li>
          ))
        ) : (
          <li class="pal-empty">No matches</li>
        )}
      </ul>
      <div class="foot">
        <span>
          <kbd>↑</kbd> <kbd>↓</kbd> move
        </span>
        <span>
          <kbd>Enter</kbd> open
        </span>
        <span>
          <kbd>Esc</kbd> close
        </span>
        {note && <span>{note}</span>}
      </div>
    </Modal>
  );
}
