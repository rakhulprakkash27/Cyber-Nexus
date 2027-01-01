export const iconPaths = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
  network: "M12 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM5 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM19 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12 5v4m-6 7 4-5m8 5-4-5M8 11h8",
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6M8 13h8M8 17h8",
  chart: "M3 3v18h18M8 16v-4m5 4V7m5 9v-7",
  settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-6v2m0 16v2m10-10h-2M4 12H2m17.07-7.07-1.42 1.42M6.35 17.65l-1.42 1.42m14.14 0-1.42-1.42M6.35 6.35 4.93 4.93",
  search: "m21 21-4.3-4.3M10.8 18a7.2 7.2 0 1 0 0-14.4 7.2 7.2 0 0 0 0 14.4Z",
  arrow: "M5 12h14m-7-7 7 7-7 7",
  upload: "M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4",
  download: "M12 4v12m-5-5 5 5 5-5M4 20h16",
  close: "M18 6 6 18M6 6l12 12",
  shield: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z M9 12l2 2 4-4",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-10v4m0-8h.01",
  check: "m20 6-11 11-5-5",
  trash: "M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14M10 11v6m4-6v6",
  refresh: "M21 12a9 9 0 1 1-2.64-6.36L21 8m0-5v5h-5",
  menu: "M4 7h16M4 12h16M4 17h16",
  spark: "m12 3 1.9 5.8H20l-4.9 3.6 1.9 5.8-5-3.6-5 3.6 1.9-5.8L4 8.8h6.1z",
  book: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z",
  alert: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0ZM12 9v4m0 4h.01",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  layers: "m12 2 10 5-10 5L2 7l10-5Zm0 10 10 5-10 5-10-5 10-5Z",
};

export function Icon({ name, size = 18, className = "" }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={iconPaths[name] || iconPaths.grid} />
    </svg>
  );
}

export function Card({ children, className = "", id }) {
  return (
    <section
      id={id}
      className={`rounded-2xl border border-white/[.075] bg-[#0d1929]/90 shadow-[0_12px_40px_rgba(0,0,0,.18)] backdrop-blur-sm ${className}`}
    >
      {children}
    </section>
  );
}

export function SectionTitle({ eyebrow, title, description, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        {eyebrow && (
          <p className="text-[10px] font-semibold uppercase tracking-[.22em] text-cyan-300/80">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-1 text-[18px] font-semibold tracking-tight text-slate-100">
          {title}
        </h2>
        {description && <p className="mt-1 text-xs text-slate-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, change, icon, tone, onClick }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Card className="p-4 sm:p-5 transition hover:border-white/[.14]">
      <Tag
        type={onClick ? "button" : undefined}
        onClick={onClick}
        className={`flex w-full items-start justify-between text-left ${onClick ? "cursor-pointer" : ""}`}
      >
        <div>
          <p className="text-xs text-slate-400">{label}</p>
          <p className="mt-2 text-[28px] font-semibold tracking-tight text-white">
            {value ?? "—"}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">{change}</p>
        </div>
        <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tone}`}>
          <Icon name={icon} />
        </div>
      </Tag>
    </Card>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    Consistent: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
    Duplicate: "border-violet-400/20 bg-violet-400/10 text-violet-200",
    Review: "border-amber-300/20 bg-amber-300/10 text-amber-100",
  };
  const dot = {
    Consistent: "bg-emerald-300",
    Duplicate: "bg-violet-300",
    Review: "bg-amber-300",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${
        styles[status] || styles.Review
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot[status] || dot.Review}`} />
      {status}
    </span>
  );
}

export function Banner({ tone = "amber", icon = "shield", title, children }) {
  const tones = {
    amber: "border-amber-300/15 bg-amber-300/[.04] text-amber-100/80",
    cyan: "border-cyan-300/15 bg-cyan-300/[.05] text-cyan-100/85",
    rose: "border-rose-400/20 bg-rose-400/[.07] text-rose-200",
    emerald: "border-emerald-400/20 bg-emerald-400/[.06] text-emerald-200",
  };
  return (
    <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-xs leading-5 ${tones[tone] || tones.amber}`}>
      <Icon name={icon} size={16} className="mt-0.5 shrink-0 opacity-90" />
      <div>
        {title && <p className="font-medium text-white">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
