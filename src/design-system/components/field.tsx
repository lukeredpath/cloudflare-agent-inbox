import type { ComponentChildren } from "preact";
import { Icon } from "./icon.tsx";

/*
 * Form fields. A field with id "x" expects its control to have id "i-x" and
 * aria-describedby={describedBy("x", hasHint)}; the hint is "h-x" and the error "e-x".
 */

export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: ComponentChildren;
  hint?: ComponentChildren;
  error?: string;
  children: ComponentChildren;
}) {
  return (
    <div class={`field${error ? " invalid" : ""}`} data-field={id}>
      <label for={`i-${id}`}>{label}</label>
      {hint && (
        <p class="hint" id={`h-${id}`}>
          {hint}
        </p>
      )}
      {children}
      <FieldError id={id} error={error} />
    </div>
  );
}

/** For controls made of several inputs, where a <label for> has nothing single to point at. */
export function FieldGroup({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: ComponentChildren;
  hint?: ComponentChildren;
  error?: string;
  children: ComponentChildren;
}) {
  return (
    <div class={`field${error ? " invalid" : ""}`} data-field={id} role="group" aria-labelledby={`l-${id}`}>
      <span class="label" id={`l-${id}`}>
        {label}
      </span>
      {hint && (
        <p class="hint" id={`h-${id}`}>
          {hint}
        </p>
      )}
      {children}
      <FieldError id={id} error={error} />
    </div>
  );
}

function FieldError({ id, error }: { id: string; error?: string }) {
  return (
    <p class="err" id={`e-${id}`} aria-live="polite">
      {error && (
        <>
          <Icon name="alert" />
          {error}
        </>
      )}
    </p>
  );
}

export const describedBy = (id: string, hasHint: boolean): string => (hasHint ? `h-${id} e-${id}` : `e-${id}`);
