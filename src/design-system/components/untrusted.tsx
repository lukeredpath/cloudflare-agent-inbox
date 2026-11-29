import { Icon } from "./icon.tsx";

/*
 * Untrusted content: text that came from outside (an email, a third party, an agent writing about
 * one). These only ever render text, never HTML. An app should route every such field through them
 * (or thin wrappers that set its own label) and nowhere else.
 */

export const UNTRUSTED = "Untrusted content";

/** A marked block: a dashed tray with a label, the text as preformatted plain text. */
export function Untrusted({ text, label = UNTRUSTED }: { text: string; label?: string }) {
  return (
    <div class="ut">
      <div class="ut-label">
        <Icon name="alert" />
        {label}
      </div>
      <pre class="ut-body">{text}</pre>
    </div>
  );
}

/** The inline form, for a subject in a table cell and the like. `truncate` keeps it to one line. */
export function UntrustedInline({ text, truncate, title = UNTRUSTED }: { text: string; truncate?: boolean; title?: string }) {
  return (
    <span class={`uti${truncate ? " trunc" : ""}`} title={title}>
      {text}
    </span>
  );
}
