# Design system

The styles and components behind the Agent Inbox admin, kept apart from it so another app can
use them with its own look. It is a quiet, dense operator-console style: light and dark, system
fonts, one accent colour, and a marked treatment for untrusted content.

It lives inside this repo for now. **Nothing in this directory may import from outside it**, and
the only package it uses is Preact: `npm run typecheck` checks both (see
`scripts/design-system-boundary.ts`), and the directory has its own `tsconfig.json`. That keeps it
ready to be lifted out whole; where it goes is still open (see the end of this file).

## Layout

```
src/design-system/
  index.ts              public surface: every component and helper
  styles/
    index.css           the whole library in one import
    tokens.css          design tokens: the neutral base theme
    base.css            reset, type, focus, icons, reduced motion
    shell.css           app frame: top bar + side navigation, or two panels
    layout.css          page head, panels, description lists, grid helpers
    buttons.css pill.css table.css untrusted.css secrets.css lists.css
    controls.css forms.css dialog.css palette.css toast.css states.css
    utilities.css       one-off helpers (the CSP forbids inline styles)
  components/           Preact components (see below)
  lib/
    store.ts            a tiny observable value, used by toasts and confirm
    color-scheme.ts     light / dark / system, remembered in localStorage
```

## Using it

Load the styles, then your theme, then your app's own rules:

```css
@import "../design-system/styles/index.css";
@import "./theme.css";
/* app-only rules */
```

Apply the saved colour scheme before the first render, and mount the hosts for toasts and the
confirm dialog once:

```tsx
import { AppShell, Brand, createColorScheme, DialogHost, NavLink, Toasts } from "../design-system/index.ts";

export const colorScheme = createColorScheme("my-app-theme"); // one storage key per app
colorScheme.apply(colorScheme.load());

<AppShell layout="panels" routeKey={currentRoute} brand={<Brand href="#" mark={<Icon name="mail" />}>My app</Brand>} nav={<MyNav />}>
  {screen}
</AppShell>
<Toasts />
<DialogHost />
```

### Components

| Component | What it is |
| --- | --- |
| `AppShell`, `Brand`, `NavLink`, `NavGroup`, `NavFoot` | The app frame. `layout="bar"` (default): a sticky top bar over a side navigation. `layout="panels"`: two full-height rounded panels, no top bar. Below 760px both become a top bar with a drop-down menu. `routeKey` closes the menu and moves focus to the content when it changes. |
| `CommandPalette`, `PaletteButton` | A keyboard-driven "go to" list of `PaletteItem`s. The app opens it (for example on ⌘K). |
| `Modal` | A native modal `<dialog>`: focus trapped, Esc closes. Use the `dlg-head`, `dlg-body`, `dlg-foot` classes inside. |
| `confirm(options)`, `DialogHost` | A promise-based confirmation that lists consequences and can ask for a name to be typed. |
| `toast(message, undo?)`, `copyText`, `Toasts` | Short confirmations at the bottom of the screen. |
| `PageHead`, `Panel`, `Empty`, `TableSkeleton`, `PageSkeleton` | Page structure and loading and empty states. |
| `Field`, `FieldGroup`, `describedBy` | Labelled form fields with a hint and an error. A field `x` expects its control's id to be `i-x`. |
| `Pill` | A status pill: `ok`, `warn`, `bad`, `info`, `mark` (the highlighter) or `idle`. |
| `Untrusted`, `UntrustedInline` | Text from outside (an email, a third party), shown only as text in a marked amber tray or dashed chip. Never render such text any other way; give the app thin wrappers that set its own label. |
| `ThemePicker` | System / Light / Dark, for a `createColorScheme` store. |
| `defineIcons`, `baseIcons` | Line icons. `defineIcons({ ...baseIcons, mine: "M…" })` returns an `Icon` component that only accepts those names. |

Plenty of patterns are CSS only, used with plain markup: buttons (`btn`, `btn-primary`,
`btn-danger`, `btn-ghost`, `btn-sm`, `btn-icon`), tables (`table`, with `stack-sm` or `cards` to
reflow on phones), segmented buttons (`seg`), inputs (`input`, `select`, `textarea`), the list
editor (`le`, `vchip`), the attention list (`attn`), secrets (`masked`, `secret-panel`), banners
and the highlighter (`mark`). The Agent Inbox admin (`src/admin`) is the reference for each.

## Making a theme

Every colour, font, radius, space and shell size is a custom property on `:root`, defined in
`styles/tokens.css`. A theme is a stylesheet loaded after the library that redefines some of
them; anything it leaves out keeps the neutral value. Colours use `light-dark(light, dark)`, so
one declaration covers both schemes; the root's `data-theme` attribute (set by
`createColorScheme`) forces one, and without it the system setting wins.

```css
:root{
  --accent:light-dark(#0f766e,#5eead4);
  --accent-ink:light-dark(#ffffff,#042f2e);
  --accent-soft:light-dark(#e6f4f2,#0d2b29);
  --focus:light-dark(#0f766e,#5eead4);
  --shell-frame:light-dark(#e7ebea,#070908);
}
```

The groups, in `tokens.css` order:

- **Surfaces and text:** `--bg`, `--surface`, `--surface-2`, `--ink`, `--muted`, `--line`, `--line-strong`, `--skel`.
- **Action:** `--accent`, `--accent-ink` (text on accent), `--accent-soft`, `--focus`.
- **Status:** `--ok-*`, `--warn-*`, `--bad-*`, `--idle-*` (each `-bg` and `-ink`), `--danger`, `--danger-ink`.
- **Untrusted content:** `--ut-bg`, `--ut-line`, `--ut-ink`, `--ut-label`, `--uti-bg`, `--uti-line`. Keep these
  distinct from everything else: the point is that outside content always looks different.
- **Highlight:** `--mark`, `--mark-ink`, `--mark-line`, for what needs attention (unread, unprocessed).
- **Type:** `--font-ui`, `--font-mono`.
- **Shape and space:** `--radius-s`, `--radius`, `--radius-l` (dialogs), `--radius-xl` (shell panels), `--s1` to
  `--s6` (4 to 32px), `--control-h`, `--pop-shadow`.
- **Shell:** `--shell-nav-w`, `--shell-bar-h`, and for the panels layout `--shell-frame`, `--shell-panel`, `--shell-gap`.

Agent Inbox's own theme is `src/admin/theme.css`: it sets only colours.

## Rules the library keeps

- No inline styles or scripts (Agent Inbox's CSP forbids them), so every one-off is a class.
- No `dangerouslySetInnerHTML`; untrusted text goes through `Untrusted` / `UntrustedInline`.
- Every control works by keyboard and has a visible focus ring; buttons, inputs and navigation links grow for touch on phones.
- Motion is off under `prefers-reduced-motion`.

## Open decisions before another app uses it

1. **Where it lives.** Options: a package in its own repo (published to npm or GitHub Packages,
   or installed from a git tag), a git submodule or subtree in each app, or a monorepo holding
   Agent Inbox, Postroom and the library. The boundary check makes any of them a move of this
   directory plus an import-path change.
2. **Build step.** Today it ships as source: `.tsx` and `.css` files that each app compiles with
   its own toolchain (Vite here). As a package it can stay source-only (simplest; the app must
   compile TypeScript and resolve CSS `@import`), or publish compiled JS, type declarations and
   one bundled CSS file.
3. **Framework coupling.** The components are Preact. Postroom renders on the server with Hono
   JSX and htmx, so it cannot use the interactive ones (`AppShell`'s menu, `CommandPalette`,
   `Modal`, `confirm`, toasts) as they are. The CSS and class names work anywhere, and the
   stateless components (`PageHead`, `Panel`, `Empty`, `Pill`, `Field`, `Untrusted`, icons) use no
   hooks, so they could become runtime-neutral JSX. Choices: CSS and markup conventions only for
   Postroom; a shared set of stateless components with small Preact and Hono adapters; or
   server-rendered versions of the interactive pieces driven by htmx and a little vanilla JS.
4. **Naming.** Classes (`.btn`, `.panel`) and tokens (`--bg`, `--ink`) are unprefixed. That is fine
   while the library owns the whole page; a prefix (say `ds-`) would avoid clashes if it ever
   shares a page with other CSS.
5. **Assets.** There are none to host: icons are inline SVG paths and fonts are system stacks. If
   a theme adds a web font or a logo file, decide whether the library or each app serves it. The
   Agent Inbox admin's CSP allows same-origin images and stylesheets but no fonts at all, so a web
   font would also need a `font-src` there.
6. **Versioning.** Once two apps depend on it, token renames and class changes become breaking
   changes, so it needs its own version and changelog.
