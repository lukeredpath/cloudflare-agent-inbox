import type { LaneStatus, MessageListItem } from "../worker/admin/types.ts";
import { Empty, Pill, Untrusted as UntrustedBlock, UntrustedInline as UntrustedRun } from "../design-system/index.ts";
import { ApiRequestError } from "./api.ts";
import { refreshAll } from "./data.ts";
import { Icon } from "./icons.tsx";
import { navigate, to } from "./router.ts";

/*
 * Agent Inbox's own components, built from the design system (src/design-system).
 */

/* ---------- Untrusted content ----------
 *
 * Anything from an email, or written by an agent about one, goes through these two components and
 * nowhere else. They only ever render text: nothing in this app sets innerHTML, and email-derived
 * fields (named untrusted_* in the API) must not be rendered any other way.
 */

export const UNTRUSTED_LABEL = "From the email, untrusted";

export const Untrusted = ({ text, label = UNTRUSTED_LABEL }: { text: string; label?: string }) => <UntrustedBlock text={text} label={label} />;

export const UntrustedInline = ({ text, truncate }: { text: string; truncate?: boolean }) => (
  <UntrustedRun text={text} truncate={truncate} title={UNTRUSTED_LABEL} />
);

/* ---------- Pills ---------- */

export const LaneStatusPill = ({ status }: { status: LaneStatus }) =>
  status === "active" ? <Pill tone="ok">Active</Pill> : <Pill tone="warn">Paused</Pill>;

/** Unprocessed is the thing to act on, so it gets the highlighter. In a list, processed is quiet text, not a pill. */
export const ProcessedPill = ({ processed, quiet }: { processed: unknown; quiet?: boolean }) =>
  processed ? quiet ? <span class="muted">Processed</span> : <Pill>Processed</Pill> : <Pill tone="mark">Unprocessed</Pill>;

export function MessageFlags({ message }: { message: Pick<MessageListItem, "is_test" | "keep" | "transform_error_count"> }) {
  return (
    <span class="flags">
      {message.is_test && <Pill plain>Test</Pill>}
      {message.keep && (
        <Pill plain title="Exempt from retention">
          Kept
        </Pill>
      )}
      {message.transform_error_count > 0 && (
        <Pill tone="bad" plain>
          Transform error
        </Pill>
      )}
    </span>
  );
}

/* ---------- States ---------- */

export function NotFound() {
  return (
    <Empty
      icon={<Icon name="search" />}
      title="Nothing at this address"
      text="The lane, message or page may have been deleted."
      action={
        <a class="btn" href={to.overview()}>
          Back to overview
        </a>
      }
    />
  );
}

/** A failed load. A 404 is a missing thing, not an outage. */
export function LoadError({ error, what }: { error: ApiRequestError; what: string }) {
  if (error.status === 404) return <NotFound />;
  if (error.status === 401) return null; // the session banner already says it
  return (
    <div class="state-page">
      <div class="state-card">
        <span class="ic ic-bad">
          <Icon name="alert" />
        </span>
        <h3>{what} couldn’t be loaded</h3>
        <p class="muted">Nothing has changed on the server.</p>
        <Untrusted text={error.message} label="Error text, may include values from the email" />
        <div class="row">
          <button class="btn btn-primary" type="button" onClick={refreshAll}>
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}

/** A row that opens its target on click, unless the click was on something interactive inside it. */
export const rowLink = (hash: string) => (e: MouseEvent) => {
  if ((e.target as HTMLElement).closest("a,button,input,select")) return;
  navigate(hash);
};
