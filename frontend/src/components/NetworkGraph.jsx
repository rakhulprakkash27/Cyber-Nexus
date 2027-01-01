import { useState } from "react";

export const CLUSTER_COLORS = ["#53d4dc", "#a890ff", "#f4b65d", "#73d79a", "#f27c8a"];

export function getClusterColor(clusterId) {
  if (clusterId === -1) return "#94a3b8";
  return CLUSTER_COLORS[Math.abs(clusterId) % CLUSTER_COLORS.length];
}

export function NetworkGraph({
  graph,
  path,
  selected,
  onSelect,
  activeCluster = "all",
  activeKind = "all",
  heightClass = "h-[350px] sm:h-[420px]",
  focusedNodeId = null,
  onFocusNode,
}) {
  const [hovered, setHovered] = useState(null);
  const nodes = graph?.nodes || [];
  const edges = graph?.edges || [];
  const highlighted = path?.path || [];
  const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n]));

  const isNodeVisible = (node) => {
    const clusterOk = activeCluster === "all" || String(node.cluster) === String(activeCluster);
    const kindOk = activeKind === "all" || node.kind === activeKind;
    return clusterOk && kindOk;
  };

  return (
    <div
      className={`grid-bg relative overflow-hidden rounded-xl border border-white/[.06] bg-[#07111f]/60 ${heightClass}`}
    >
      <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-2 text-[10px]">
        <span className="rounded-full border border-white/10 bg-[#0a1523]/90 px-2.5 py-1 text-slate-300">
          DBSCAN · {graph?.clustering?.features?.length || 3} features
        </span>
        <span className="rounded-full border border-white/10 bg-[#0a1523]/90 px-2.5 py-1 text-slate-400">
          {nodes.length} entities · {edges.length} links
        </span>
        {path?.found && (
          <span className="rounded-full border border-amber-300/25 bg-amber-300/10 px-2.5 py-1 text-amber-200">
            Shortest path: {path.hops} hop{path.hops === 1 ? "" : "s"}
          </span>
        )}
      </div>

      <svg
        viewBox="0 0 100 100"
        className="h-full w-full"
        role="img"
        aria-label="Interactive fictional network graph"
      >
        <defs>
          <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="1.4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {edges.map((edge) => {
          const from = nodeById[edge.source];
          const to = nodeById[edge.target];
          if (!from || !to) return null;
          const visible = isNodeVisible(from) && isNodeVisible(to);
          const idxA = highlighted.indexOf(edge.source);
          const idxB = highlighted.indexOf(edge.target);
          const active = idxA !== -1 && idxB !== -1 && Math.abs(idxA - idxB) === 1;
          const connectedToFocus =
            focusedNodeId && (edge.source === focusedNodeId || edge.target === focusedNodeId);
          return (
            <g key={`${edge.source}-${edge.target}`}>
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={active ? "#f5bd61" : connectedToFocus ? "#53d4dc" : "#51647c"}
                strokeWidth={active ? 0.65 : connectedToFocus ? 0.48 : 0.28 + edge.weight * 0.04}
                strokeOpacity={visible ? (active ? 0.98 : connectedToFocus ? 0.85 : 0.45) : 0.1}
                strokeDasharray={active || connectedToFocus ? "none" : "1.2 1.1"}
              />
              <title>
                {from.label} ↔ {to.label} · {edge.type} (weight {edge.weight})
              </title>
            </g>
          );
        })}

        {nodes.map((node) => {
          const visible = isNodeVisible(node);
          const color = getClusterColor(node.cluster);
          const isEndpoint = selected?.source === node.id || selected?.target === node.id;
          const inPath = highlighted.includes(node.id);
          const isFocused = focusedNodeId === node.id;
          return (
            <g
              key={node.id}
              className="cursor-pointer transition-opacity duration-200"
              style={{ opacity: visible ? 1 : 0.2 }}
              role="button"
              tabIndex="0"
              aria-label={`${node.label}, ${node.kind}, cluster ${node.cluster}`}
              onClick={() => {
                onSelect?.(node.id);
                onFocusNode?.(node.id);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect?.(node.id);
                  onFocusNode?.(node.id);
                }
              }}
              onMouseEnter={() => setHovered(node.id)}
              onMouseLeave={() => setHovered(null)}
            >
              {(isEndpoint || inPath || isFocused) && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isFocused ? "6.6" : "5.6"}
                  fill="none"
                  stroke={inPath ? "#f5bd61" : color}
                  strokeOpacity={isFocused ? 0.9 : 0.65}
                  strokeWidth={isFocused ? 0.55 : 0.4}
                  filter={inPath || isFocused ? "url(#glow)" : undefined}
                />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r={isEndpoint || isFocused ? "3.8" : 2.6 + Math.min(node.volume, 10) * 0.1}
                fill={color}
                fillOpacity={hovered === node.id || isFocused ? 1 : 0.85}
                stroke="#07111f"
                strokeWidth="0.8"
              />
              <text
                x={node.x}
                y={node.y + 7.2}
                textAnchor="middle"
                fill={isEndpoint || inPath || isFocused ? "#f8fafc" : "#c6d3e2"}
                fontSize="2.35"
                fontWeight={isEndpoint || isFocused ? "600" : "400"}
              >
                {node.label}
              </text>
              <title>
                {node.label} · {node.kind} · Cluster {node.cluster} · Volume {node.volume}
              </title>
            </g>
          );
        })}
      </svg>

      {hovered && nodeById[hovered] && (
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-xl border border-white/10 bg-[#07111f]/95 px-3.5 py-2.5 text-[11px] shadow-2xl">
          <p className="font-semibold text-white">{nodeById[hovered].label}</p>
          <p className="mt-0.5 text-slate-400">
            {nodeById[hovered].kind} · Cluster {nodeById[hovered].cluster} · Volume{" "}
            {nodeById[hovered].volume} · Tenure {nodeById[hovered].tenure}y
          </p>
        </div>
      )}
    </div>
  );
}
