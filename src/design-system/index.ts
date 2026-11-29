/*
 * The design system's public surface. Import components from here and the styles from
 * styles/index.css. Nothing in this directory may import from outside it (npm run typecheck checks).
 */
export { CommandPalette, PaletteButton, type PaletteItem } from "./components/command-palette.tsx";
export { describedBy, Field, FieldGroup } from "./components/field.tsx";
export { baseIcons, defineIcons } from "./components/icon.tsx";
export { confirm, DialogHost, Modal, type ConfirmOptions } from "./components/modal.tsx";
export { Empty, PageHead, PageSkeleton, Panel, TableSkeleton } from "./components/page.tsx";
export { Pill, type Tone } from "./components/pill.tsx";
export { AppShell, Brand, NavFoot, NavGroup, NavLink, type ShellLayout } from "./components/shell.tsx";
export { ThemePicker } from "./components/theme-picker.tsx";
export { copyText, toast, Toasts } from "./components/toast.tsx";
export { UNTRUSTED, Untrusted, UntrustedInline } from "./components/untrusted.tsx";
export { createColorScheme, type ColorScheme, type ColorSchemeStore } from "./lib/color-scheme.ts";
export { createStore, useStore, type Store } from "./lib/store.ts";
