import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { Icon } from "./icon.tsx";

/**
 * The app frame: a skip button, a top bar (menu button, brand, then `bar` and `account`), the side
 * navigation and the main column. Below 760px the navigation becomes a drop-down menu.
 *
 * `layout="panels"` drops the top bar on wider screens: the navigation and the main column become two
 * full-height panels, with the brand and `bar` at the head of the navigation and `account` at its foot.
 *
 * `routeKey` should change whenever the screen changes: the menu closes, and (after the first
 * screen) focus moves to the main column and the page scrolls to the top.
 */
export type ShellLayout = "bar" | "panels";

export function AppShell({
  layout = "bar",
  brand,
  bar,
  account,
  nav,
  navLabel = "Main",
  routeKey,
  children,
}: {
  layout?: ShellLayout;
  brand: ComponentChildren;
  bar?: ComponentChildren;
  /** Who is signed in, or similar. */
  account?: ComponentChildren;
  nav: ComponentChildren;
  navLabel?: string;
  routeKey: string;
  children: ComponentChildren;
}) {
  const [menu, setMenu] = useState(false);
  const main = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  const first = useRef(true);
  useEffect(() => {
    setMenu(false);
    if (first.current) first.current = false;
    else {
      main.current?.focus({ preventScroll: true });
      scrollTo(0, 0);
      main.current?.scrollTo?.(0, 0); // the panels layout scrolls the main column, not the page
    }
  }, [routeKey]);

  // Listening from the start (rather than from an effect that runs after the menu opens) means a quick
  // Escape or tap outside is never missed.
  const menuOpen = useRef(menu);
  menuOpen.current = menu;
  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      if (menuOpen.current && !(e.target as HTMLElement).closest("#nav,#menu-btn")) setMenu(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (menuOpen.current && e.key === "Escape") {
        setMenu(false);
        menuButton.current?.focus();
      }
    };
    addEventListener("pointerdown", onPointer);
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("pointerdown", onPointer);
      removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <>
      <button class="btn skip" type="button" onClick={() => main.current?.focus()}>
        Skip to content
      </button>
      <div class={layout === "panels" ? "shell panels" : "shell"}>
        <header class="topbar">
          <button
            ref={menuButton}
            class="btn btn-ghost btn-icon menu-btn"
            type="button"
            id="menu-btn"
            aria-expanded={menu}
            aria-controls="nav"
            aria-label="Menu"
            onClick={() => setMenu(!menu)}
          >
            <span class="when-closed">
              <Icon name="menu" />
            </span>
            <span class="when-open">
              <Icon name="x" />
            </span>
          </button>
          {brand}
          <span class="spacer" />
          {bar}
          {layout === "bar" && account}
        </header>
        <nav class={`sidenav${menu ? " open" : ""}`} id="nav" aria-label={navLabel}>
          {layout === "panels" && (
            <div class="sidenav-head">
              {brand}
              {bar}
            </div>
          )}
          {nav}
          {layout === "panels" && account && <div class="sidenav-account">{account}</div>}
        </nav>
        <main class="main" id="main" tabIndex={-1} ref={main}>
          {children}
        </main>
      </div>
    </>
  );
}

/** The app's name in the top bar, with a small square mark (an icon) before it. */
export function Brand({ href, mark, children }: { href: string; mark: ComponentChildren; children: ComponentChildren }) {
  return (
    <a class="brand" href={href}>
      <span class="brand-mark" aria-hidden="true">
        {mark}
      </span>
      {children}
    </a>
  );
}

export function NavLink({
  href,
  icon,
  current,
  class: className,
  children,
}: {
  href: string;
  icon: ComponentChildren;
  current?: boolean;
  class?: string;
  children: ComponentChildren;
}) {
  return (
    <a class={className ? `nav-link ${className}` : "nav-link"} href={href} aria-current={current ? "page" : undefined}>
      {icon}
      {children}
    </a>
  );
}

/** A small heading between groups of links. */
export const NavGroup = ({ children }: { children: ComponentChildren }) => <div class="nav-group">{children}</div>;

/** Pinned to the bottom of the navigation. */
export const NavFoot = ({ children }: { children: ComponentChildren }) => <div class="nav-foot">{children}</div>;
