import { useMemo, useState } from "react";
import { getClusterColor, NetworkGraph } from "../components/NetworkGraph";
import { Banner, Card, Icon, SectionTitle } from "../components/ui";

export function NetworkPage({ graph, clusters, pathResult, selected, setSelected }) {
  const [activeCluster, setActiveCluster] = useState("all");
  const [activeKind, setActiveKind] = useState("all");
  const [focusedNodeId, setFocusedNodeId] = useState(selected.source || "n-101");

  const nodes = graph?.nodes || [];
  const edges = graph?.edges || [];
  const nodeById = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);
  const kinds = useMemo(() => Array.from(new Set(nodes.map((n) => n.kind))).sort(), [nodes]);

  const focusedNode = nodeById[focusedNodeId] || nodes[0] || null;
  const neighbors = useMemo(() => {
    if (!focusedNode) return [];
    return edges
      .filter((e) => e.source === focusedNode.id || e.target === focusedNode.id)
      .map((e) => {
        const otherId = e.source === focusedNode.id ? e.target : e.source;
        return { ...e, other: nodeById[otherId] };
      })
      .filter((e) => e.other);
  }, [edges, focusedNode, nodeById]);

  const clusterList = clusters?.clusters || [];

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.22em] text-cyan-300/80">
            Relationship intelligence
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Network explorer
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Explore DBSCAN clusters, inspect node connections, and trace shortest paths via NetworkX.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by entity type"
            value={activeKind}
            onChange={(e) => setActiveKind(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#0d1929] px-3 py-2 text-xs text-slate-200"
          >
            <option value="all">All entity types</option>
            {kinds.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by cluster"
            value={activeCluster}
            onChange={(e) => setActiveCluster(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#0d1929] px-3 py-2 text-xs text-slate-200"
          >
            <option value="all">All clusters</option>
            {clusterList.map((c) => (
              <option key={c.id} value={String(c.id)}>
                Cluster {c.id} ({c.size})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Path Finder Bar */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Shortest path
            </span>
            <select
              aria-label="Source entity"
              value={selected.source}
              onChange={(e) => setSelected((s) => ({ ...s, source: e.target.value }))}
              className="rounded-lg border border-white/10 bg-[#091421] px-3 py-2 text-xs text-slate-200"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                </option>
              ))}
            </select>
            <Icon name="arrow" size={14} className="text-slate-500" />
            <select
              aria-label="Target entity"
              value={selected.target}
              onChange={(e) => setSelected((s) => ({ ...s, target: e.target.value }))}
              className="rounded-lg border border-white/10 bg-[#091421] px-3 py-2 text-xs text-slate-200"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => setSelected((s) => ({ source: s.target, target: s.source }))}
              className="rounded-lg border border-white/10 px-2.5 py-2 text-[11px] text-slate-300 hover:bg-white/[.05]"
            >
              Swap
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {pathResult?.found ? (
              pathResult.path.map((id, i) => (
                <span key={id} className="inline-flex items-center gap-1.5">
                  <button
                    onClick={() => setFocusedNodeId(id)}
                    className="rounded-md border border-amber-300/25 bg-amber-300/10 px-2 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-300/20"
                  >
                    {nodeById[id]?.label || id}
                  </button>
                  {i < pathResult.path.length - 1 && (
                    <span className="text-slate-500">→</span>
                  )}
                </span>
              ))
            ) : (
              <span className="text-slate-400">No path found in this demo graph.</span>
            )}
          </div>
        </div>
      </Card>

      {/* Main Graph + Node Inspector */}
      <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
        <Card className="p-4 sm:p-5">
          <NetworkGraph
            graph={graph}
            path={pathResult}
            selected={selected}
            activeCluster={activeCluster}
            activeKind={activeKind}
            focusedNodeId={focusedNodeId}
            onFocusNode={setFocusedNodeId}
            onSelect={(id) =>
              setSelected((s) => ({
                ...s,
                [s.source === id ? "target" : "source"]: id,
              }))
            }
            heightClass="h-[380px] sm:h-[460px]"
          />
          {pathResult?.explanation && (
            <p className="mt-3 text-[11px] text-slate-500">{pathResult.explanation}</p>
          )}
        </Card>

        <Card className="flex flex-col p-5">
          <SectionTitle
            eyebrow="Entity inspector"
            title={focusedNode ? focusedNode.label : "Select a node"}
            description={focusedNode ? `${focusedNode.kind} · ID ${focusedNode.id}` : "Click any node on the graph."}
          />

          {focusedNode && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-white/[.06] bg-white/[.02] p-3">
                  <p className="text-[10px] text-slate-500">Cluster</p>
                  <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-white">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: getClusterColor(focusedNode.cluster) }}
                    />
                    Cluster {focusedNode.cluster}
                  </p>
                </div>
                <div className="rounded-xl border border-white/[.06] bg-white/[.02] p-3">
                  <p className="text-[10px] text-slate-500">Interaction vol.</p>
                  <p className="mt-1 text-sm font-semibold text-white">{focusedNode.volume}</p>
                </div>
                <div className="rounded-xl border border-white/[.06] bg-white/[.02] p-3">
                  <p className="text-[10px] text-slate-500">Tenure (years)</p>
                  <p className="mt-1 text-sm font-semibold text-white">{focusedNode.tenure}</p>
                </div>
                <div className="rounded-xl border border-white/[.06] bg-white/[.02] p-3">
                  <p className="text-[10px] text-slate-500">Synthetic score</p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {focusedNode.risk.toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setSelected((s) => ({ ...s, source: focusedNode.id }))}
                  className="flex-1 rounded-lg border border-white/10 bg-white/[.03] px-3 py-2 text-[11px] font-medium text-slate-200 hover:bg-white/[.07]"
                >
                  Set as Source
                </button>
                <button
                  onClick={() => setSelected((s) => ({ ...s, target: focusedNode.id }))}
                  className="flex-1 rounded-lg border border-cyan-300/20 bg-cyan-300/[.07] px-3 py-2 text-[11px] font-medium text-cyan-200 hover:bg-cyan-300/[.12]"
                >
                  Set as Target
                </button>
              </div>

              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Direct connections ({neighbors.length})
                </p>
                <div className="space-y-2">
                  {neighbors.map((edge) => (
                    <button
                      key={`${edge.source}-${edge.target}`}
                      onClick={() => setFocusedNodeId(edge.other.id)}
                      className="flex w-full items-center justify-between rounded-lg border border-white/[.05] bg-white/[.02] px-3 py-2.5 text-left transition hover:border-cyan-300/25"
                    >
                      <div>
                        <p className="text-xs font-medium text-slate-200">{edge.other.label}</p>
                        <p className="text-[10px] text-slate-500">{edge.type}</p>
                      </div>
                      <span className="rounded-md bg-white/[.06] px-2 py-0.5 text-[10px] text-slate-300">
                        w={edge.weight}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Cluster Summary Cards */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-white">DBSCAN cluster summary</h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {clusterList.map((cluster) => (
            <Card key={cluster.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ background: getClusterColor(cluster.id) }}
                  />
                  <p className="text-sm font-semibold text-white">
                    {cluster.id === -1 ? "Outlier / Noise (-1)" : `Cluster ${cluster.id}`}
                  </p>
                </div>
                <span className="rounded-full bg-white/[.06] px-2.5 py-0.5 text-[10px] text-slate-300">
                  {cluster.size} {cluster.size === 1 ? "entity" : "entities"}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {cluster.entityIds.map((id) => (
                  <button
                    key={id}
                    onClick={() => {
                      setFocusedNodeId(id);
                      setActiveCluster("all");
                    }}
                    className="rounded-md border border-white/[.07] bg-white/[.03] px-2 py-1 text-[10px] text-slate-300 hover:border-cyan-300/30 hover:text-white"
                  >
                    {nodeById[id]?.label || id}
                  </button>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>

      <Banner tone="amber" icon="info">
        {clusters?.explanation ||
          "DBSCAN groups nodes using standardized interaction volume, tenure, and synthetic score. Cluster IDs are arbitrary labels, not risk judgments."}
      </Banner>
    </div>
  );
}
