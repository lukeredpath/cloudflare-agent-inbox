import type { ComponentChildren } from "preact";
import { useContext, useEffect, useMemo, useRef, useState } from "preact/hooks";
import {
  AppShell,
  Brand,
  CommandPalette,
  Modal,
  NavFoot,
  NavGroup,
  NavLink,
  PaletteButton,
  ThemePicker,
  useStore,
  type PaletteItem,
} from "../design-system/index.ts";
import type { AgentView, OverviewView, SessionView } from "../worker/admin/types.ts";
import { sessionExpired } from "./api.ts";
import { colorScheme } from "./color-scheme.ts";
import { useResource } from "./data.ts";
import { Icon, type IconName } from "./icons.tsx";
import { OverviewContext } from "./overview-context.ts";
import { navigate, to, type Route } from "./router.ts";
import { APP_TITLE, currentScreen, routeTitle } from "./route-model.ts";
import { requestNewAgent } from "./screens/new-agent.ts";

const SCREENS: { id: string; label: string; icon: IconName; href: string }[] = [
  { id: "overview", label: "Overview", icon: "home", href: to.overview() },
  { id: "messages", label: "Messages", icon: "mail", href: to.messages() },
  { id: "agents", label: "Agents", icon: "agent", href: to.agents() },
  { id: "rejections", label: "Rejections", icon: "ban", href: to.rejections() },
];

function SessionBanner() {
  const expired = useStore(sessionExpired);
  if (!expired) return null;
  return (
    <div class="banner bad" role="alert">
      <Icon name="lock" />
      <p>
        <strong>Session expired.</strong> Cloudflare Access needs you to sign in again before anything else can be loaded or saved.
      </p>
      <button class="btn btn-sm" type="button" onClick={() => location.reload()}>
        Sign in again
      </button>
    </div>
  );
}

function Nav({ route }: { route: Route }) {
  const overview = useContext(OverviewContext).data;
  const screen = currentScreen(route);
  const unprocessed = overview?.lanes.reduce((n, l) => n + l.unprocessed_count, 0) ?? 0;
  const lane = route.name === "lane" || route.name === "edit-lane" ? route.slug : null;
  return (
    <>
      {SCREENS.map((s) => (
        <NavLink key={s.id} href={s.href} icon={<Icon name={s.icon} />} current={screen === s.id && !lane}>
          {s.label}
          {s.id === "messages" && overview && (
            <span class={`count${unprocessed > 0 ? " mark" : ""}`} aria-label={`${unprocessed} unprocessed`}>
              {unprocessed}
            </span>
          )}
        </NavLink>
      ))}
      <NavGroup>Lanes</NavGroup>
      {overview?.lanes.map((l) => (
        <NavLink key={l.slug} class="lane-link" href={to.lane(l.slug)} icon={<Icon name="lane" />} current={lane === l.slug}>
          <span class="mono" title={l.slug}>
            {l.slug}
          </span>
          {l.status === "paused" ? (
            <span class="count paused" role="img" aria-label="Paused" title="Paused">
              <Icon name="pause" />
            </span>
          ) : (
            l.unprocessed_count > 0 && <span class="count mark">{l.unprocessed_count}</span>
          )}
        </NavLink>
      ))}
      <NavFoot>
        <ThemePicker scheme={colorScheme} />
        <span>
          Press <kbd>?</kbd> for shortcuts
        </span>
      </NavFoot>
    </>
  );
}

/* ---------- Command palette ---------- */

function Palette({ onClose }: { onClose: () => void }) {
  const overview = useContext(OverviewContext).data;
  const agents = useResource<AgentView[]>("/api/agents").data;

  // Messages are left out on purpose: they would put email text in the chrome.
  const items = useMemo<PaletteItem[]>(
    () => [
      ...SCREENS.map((s) => ({ label: s.label, kind: "Screen", run: () => navigate(s.href) })),
      { label: "New lane", kind: "Action", run: () => navigate(to.newLane()) },
      { label: "New agent", kind: "Action", run: requestNewAgent },
      ...(overview?.lanes ?? []).map((l) => ({ label: l.slug, kind: "Lane", mono: true, run: () => navigate(to.lane(l.slug)) })),
      ...(agents ?? []).map((a) => ({ label: a.name, kind: "Agent", mono: true, run: () => navigate(to.agents()) })),
    ],
    [overview, agents],
  );
  return (
    <CommandPalette
      items={items}
      onClose={onClose}
      placeholder="Go to a screen, lane or agent"
      note="Messages are not listed: their subjects stay out of the palette."
    />
  );
}

function ShortcutsDialog({ onClose }: { onClose: () => void }) {
  return (
    <Modal labelledBy="shortcuts-title" onClose={onClose}>
      <form method="dialog">
        <div class="dlg-head">
          <h2 id="shortcuts-title">Keyboard shortcuts</h2>
        </div>
        <div class="dlg-body">
          <dl class="dl">
            <dt>
              <kbd>⌘</kbd> <kbd>K</kbd> or <kbd>Ctrl</kbd> <kbd>K</kbd>
            </dt>
            <dd>Command palette</dd>
            <dt>
              <kbd>/</kbd>
            </dt>
            <dd>Focus the search on this screen</dd>
            <dt>
              <kbd>g</kbd> then <kbd>o</kbd>
            </dt>
            <dd>Overview</dd>
            <dt>
              <kbd>g</kbd> then <kbd>m</kbd>
            </dt>
            <dd>Messages</dd>
            <dt>
              <kbd>g</kbd> then <kbd>a</kbd>
            </dt>
            <dd>Agents</dd>
            <dt>
              <kbd>g</kbd> then <kbd>r</kbd>
            </dt>
            <dd>Rejections</dd>
            <dt>
              <kbd>n</kbd>
            </dt>
            <dd>New lane (Overview) or new agent (Agents)</dd>
            <dt>
              <kbd>?</kbd>
            </dt>
            <dd>This list</dd>
          </dl>
          <p class="muted">No single-key shortcut deletes, rotates or revokes anything.</p>
        </div>
        <div class="dlg-foot">
          <button class="btn btn-primary">Close</button>
        </div>
      </form>
    </Modal>
  );
}

function useShortcuts(route: Route, actions: { palette: () => void; help: () => void }) {
  const latest = useRef({ route, actions });
  latest.current = { route, actions };
  useEffect(() => {
    let goPending = 0;
    const onKey = (e: KeyboardEvent) => {
      const { route, actions } = latest.current;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        actions.palette();
        return;
      }
      const target = e.target as HTMLElement;
      if (/INPUT|TEXTAREA|SELECT/.test(target.tagName) || target.isContentEditable) return;
      if (document.querySelector("dialog[open]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "/") {
        const search = document.querySelector<HTMLInputElement>("[data-search]");
        if (search) {
          e.preventDefault();
          search.focus();
        }
        return;
      }
      if (e.key === "?") {
        e.preventDefault();
        actions.help();
        return;
      }
      if (goPending && Date.now() - goPending < 1200) {
        goPending = 0;
        const dest = { o: to.overview(), m: to.messages(), a: to.agents(), r: to.rejections() }[e.key];
        if (dest) {
          e.preventDefault();
          navigate(dest);
        }
        return;
      }
      if (e.key === "g") goPending = Date.now();
      else if (e.key === "n") {
        if (route.name === "overview") navigate(to.newLane());
        else if (route.name === "agents") requestNewAgent();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);
}

export function Shell({ route, children }: { route: Route; children: ComponentChildren }) {
  const overview = useResource<OverviewView>("/api/overview");
  const session = useResource<SessionView>("/api/session").data;
  const [palette, setPalette] = useState(false);
  const [help, setHelp] = useState(false);

  useShortcuts(route, { palette: () => setPalette((open) => !open), help: () => setHelp(true) });

  const routeKey = JSON.stringify(route);
  useEffect(() => {
    document.title = `${routeTitle(route)} · ${APP_TITLE}`;
  }, [routeKey]);

  return (
    <OverviewContext.Provider value={overview}>
      <AppShell
        routeKey={routeKey}
        brand={
          <Brand href={to.overview()} mark={<Icon name="mail" />}>
            Agent Inbox <small>admin</small>
          </Brand>
        }
        bar={
          <>
            <PaletteButton onClick={() => setPalette(true)} />
            <span class="who" title="Signed in through Cloudflare Access">
              {session?.email ?? ""}
            </span>
          </>
        }
        nav={<Nav route={route} />}
      >
        <SessionBanner />
        {children}
      </AppShell>
      {palette && <Palette onClose={() => setPalette(false)} />}
      {help && <ShortcutsDialog onClose={() => setHelp(false)} />}
    </OverviewContext.Provider>
  );
}
