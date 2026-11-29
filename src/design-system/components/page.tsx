import type { ComponentChildren } from "preact";

export function PageHead({
  title,
  sub,
  actions,
  crumb,
}: {
  title: ComponentChildren;
  sub?: ComponentChildren;
  actions?: ComponentChildren;
  crumb?: ComponentChildren;
}) {
  return (
    <div class="page-head">
      <div class="titles">
        {crumb && <div class="crumb">{crumb}</div>}
        <h1>{title}</h1>
        {sub && <p class="sub">{sub}</p>}
      </div>
      {actions && <div class="actions">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  meta,
  action,
  flush,
  children,
}: {
  title?: ComponentChildren;
  meta?: ComponentChildren;
  action?: ComponentChildren;
  flush?: boolean;
  children: ComponentChildren;
}) {
  return (
    <section class="panel">
      {(title || meta || action) && (
        <div class="panel-head">
          <h2>{title}</h2>
          {meta && <span class="meta">{meta}</span>}
          {action}
        </div>
      )}
      <div class={`panel-body${flush ? " flush" : ""}`}>{children}</div>
    </section>
  );
}

/** An empty state. `icon` is an icon element, such as <Icon name="search" />. */
export function Empty({
  icon,
  title,
  text,
  action,
  tight,
}: {
  icon: ComponentChildren;
  title: string;
  text: string;
  action?: ComponentChildren;
  tight?: boolean;
}) {
  return (
    <div class={`empty${tight ? " tight" : ""}`}>
      <span class="ic">{icon}</span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <table class="table" aria-busy="true">
      <tbody>
        {Array.from({ length: rows }, (_, i) => (
          <tr key={i}>
            <td>
              <span class="skel w-md" />
            </td>
            <td>
              <span class="skel w-sm" />
            </td>
            <td>
              <span class="skel w-lg" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function PageSkeleton() {
  return (
    <div class="stack" aria-busy="true">
      <section class="panel">
        <TableSkeleton />
      </section>
      <section class="panel">
        <TableSkeleton />
      </section>
    </div>
  );
}
