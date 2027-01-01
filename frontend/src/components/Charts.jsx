import { useState } from "react";

export function ActivityChart({ data = [] }) {
  const [hoverIndex, setHoverIndex] = useState(null);
  const width = 640;
  const height = 210;
  const pad = { top: 20, right: 18, bottom: 32, left: 32 };
  const max = Math.max(10, ...data.map((d) => Math.max(d.records || 0, d.reviews || 0)));
  const niceMax = Math.ceil(max / 20) * 20;

  const x = (index) =>
    pad.left + (index * (width - pad.left - pad.right)) / Math.max(data.length - 1, 1);
  const y = (value) =>
    height - pad.bottom - (value / niceMax) * (height - pad.top - pad.bottom);

  const recordsLine = data.map((d, i) => `${i ? "L" : "M"} ${x(i)} ${y(d.records)}`).join(" ");
  const reviewsLine = data.map((d, i) => `${i ? "L" : "M"} ${x(i)} ${y(d.reviews || 0)}`).join(" ");
  const recordsFill = `${recordsLine} L ${x(data.length - 1) || pad.left} ${height - pad.bottom} L ${pad.left} ${height - pad.bottom} Z`;

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="relative overflow-hidden">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[210px] w-full"
        role="img"
        aria-label="Monthly demo record and review activity chart"
      >
        <defs>
          <linearGradient id="activityFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#31c5d4" stopOpacity=".28" />
            <stop offset="100%" stopColor="#31c5d4" stopOpacity="0" />
          </linearGradient>
        </defs>
        {gridTicks.map((t) => {
          const val = Math.round(niceMax * t);
          const gy = y(val);
          return (
            <g key={t}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={gy}
                y2={gy}
                stroke="#223247"
                strokeDasharray="3 5"
              />
              <text x={pad.left - 8} y={gy + 3} fill="#64748b" fontSize="9.5" textAnchor="end">
                {val}
              </text>
            </g>
          );
        })}
        {data.length > 1 && (
          <>
            <path d={recordsFill} fill="url(#activityFill)" />
            <path
              d={recordsLine}
              fill="none"
              stroke="#52d2dc"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={reviewsLine}
              fill="none"
              stroke="#f0b75e"
              strokeWidth="1.8"
              strokeDasharray="4 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {hoverIndex !== null && (
              <line
                x1={x(hoverIndex)}
                x2={x(hoverIndex)}
                y1={pad.top}
                y2={height - pad.bottom}
                stroke="rgba(148,163,184,0.28)"
                strokeDasharray="2 3"
              />
            )}
            {data.map((d, i) => (
              <g
                key={d.month}
                onMouseEnter={() => setHoverIndex(i)}
                onMouseLeave={() => setHoverIndex(null)}
                className="cursor-pointer"
              >
                <rect
                  x={x(i) - 24}
                  y={pad.top}
                  width="48"
                  height={height - pad.top - pad.bottom}
                  fill="transparent"
                />
                <circle
                  cx={x(i)}
                  cy={y(d.records)}
                  r={hoverIndex === i ? "5" : "3.5"}
                  fill="#091522"
                  stroke="#65dce4"
                  strokeWidth="2"
                />
                <circle
                  cx={x(i)}
                  cy={y(d.reviews || 0)}
                  r={hoverIndex === i ? "4" : "2.5"}
                  fill="#091522"
                  stroke="#f0b75e"
                  strokeWidth="1.8"
                />
              </g>
            ))}
          </>
        )}
        {data.map((d, i) => (
          <text key={d.month} x={x(i)} y={height - 10} fill="#73839a" fontSize="10" textAnchor="middle">
            {d.month}
          </text>
        ))}
      </svg>
      {hoverIndex !== null && data[hoverIndex] && (
        <div className="pointer-events-none absolute right-3 top-2 rounded-lg border border-white/10 bg-[#07111f]/95 px-3 py-2 text-[11px] shadow-xl">
          <p className="font-semibold text-white">{data[hoverIndex].month}</p>
          <p className="mt-0.5 text-cyan-300">{data[hoverIndex].records} records screened</p>
          <p className="text-amber-200">{data[hoverIndex].reviews || 0} flagged for review</p>
        </div>
      )}
    </div>
  );
}

export function Breakdown({ values = [], totalDocs }) {
  const totalCount =
    totalDocs ?? values.reduce((sum, item) => sum + (item.count ?? item.value), 0);
  const sumPct = values.reduce((sum, item) => sum + item.value, 0) || 1;
  const colors = ["#4ed1d8", "#f0b75e", "#9a86f8"];
  let accumulated = 0;
  const stops = values
    .map((item, index) => {
      const start = (accumulated / sumPct) * 100;
      accumulated += item.value;
      return `${colors[index % colors.length]} ${start}% ${(accumulated / sumPct) * 100}%`;
    })
    .join(", ");

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <div
        className="relative h-[132px] w-[132px] shrink-0 rounded-full shadow-inner"
        style={{ background: totalCount === 0 ? "#18273c" : `conic-gradient(${stops})` }}
      >
        <div className="absolute inset-[16px] grid place-items-center rounded-full bg-[#0d1929] text-center">
          <div>
            <p className="text-2xl font-semibold text-white">{totalCount}</p>
            <p className="text-[9px] uppercase tracking-widest text-slate-500">Docs</p>
          </div>
        </div>
      </div>
      <div className="w-full space-y-3">
        {values.map((item, index) => (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center gap-2 text-xs">
              <i
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: colors[index % colors.length] }}
              />
              <span className="text-slate-300">{item.label}</span>
              <span className="ml-auto text-slate-500">
                {item.count !== undefined ? `${item.count} · ` : ""}
                <b className="font-semibold text-slate-100">{item.value}%</b>
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[.05]">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${item.value}%`,
                  background: colors[index % colors.length],
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
