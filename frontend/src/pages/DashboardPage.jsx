import { ActivityChart, Breakdown } from "../components/Charts";
import { NetworkGraph } from "../components/NetworkGraph";
import { Banner, Card, Icon, SectionTitle, StatCard, StatusBadge } from "../components/ui";

export function DashboardPage({
  dashboard,
  graph,
  pathResult,
  selected,
  onSelectNode,
  documents,
  loading,
  onNavigate,
  onOpenDocument,
  onDownloadPdf,
}) {
  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-cyan-300/15 bg-cyan-300/[.06] px-2.5 py-1 text-[10px] font-medium tracking-wide text-cyan-200">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" /> LIVE WORKSPACE
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Good morning, Analyst
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Review-first overview of synthetic entities, mapped links, and screened documents.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate("documents")}
            className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-300/[.08] px-3.5 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-300/[.14]"
          >
            <Icon name="upload" size={14} /> Upload document
          </button>
          <button
            onClick={onDownloadPdf}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-3.5 py-2 text-xs font-semibold text-[#07111f] hover:bg-cyan-200"
          >
            <Icon name="download" size={14} /> Export PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="Network entities"
          value={loading ? "…" : dashboard?.networkEntities}
          change="Across fictional org units"
          icon="network"
          tone="bg-cyan-300/10 text-cyan-200"
          onClick={() => onNavigate("network")}
        />
        <StatCard
          label="Mapped relationships"
          value={loading ? "…" : dashboard?.relationships}
          change="Shared activity links"
          icon="layers"
          tone="bg-violet-400/15 text-violet-200"
          onClick={() => onNavigate("network")}
        />
        <StatCard
          label="Documents screened"
          value={loading ? "…" : dashboard?.documentCount}
          change="Uploaded + sample records"
          icon="file"
          tone="bg-amber-300/10 text-amber-200"
          onClick={() => onNavigate("documents")}
        />
        <StatCard
          label="Needs human review"
          value={loading ? "…" : dashboard?.needsReview}
          change="Not an automated decision"
          icon="shield"
          tone="bg-rose-300/10 text-rose-200"
          onClick={() => onNavigate("documents")}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
        <Card className="p-5">
          <SectionTitle
            eyebrow="Activity overview"
            title="Screening activity"
            description="Hover a month to inspect screened vs flagged sample records."
            action={
              <div className="flex items-center gap-3 text-[10px] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <i className="h-2 w-2 rounded-full bg-cyan-300" /> Screened
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="h-2 w-2 rounded-full bg-amber-300" /> Flagged
                </span>
              </div>
            }
          />
          <ActivityChart data={dashboard?.monthlyActivity} />
        </Card>

        <Card className="p-5">
          <SectionTitle
            eyebrow="Review distribution"
            title="Signal breakdown"
            description="Live status distribution from SQLite."
          />
          <div className="flex min-h-[195px] items-center justify-center">
            <Breakdown
              values={dashboard?.reviewBreakdown}
              totalDocs={dashboard?.documentCount}
            />
          </div>
          <p className="mt-3 border-t border-white/[.05] pt-3 text-[10px] leading-4 text-slate-500">
            Categories summarize workflow states only; they are not measures of identity or intent.
          </p>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <Card className="p-5">
          <SectionTitle
            eyebrow="Relationship preview"
            title="Network snapshot"
            action={
              <button
                onClick={() => onNavigate("network")}
                className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:text-cyan-200"
              >
                Full explorer <Icon name="arrow" size={14} />
              </button>
            }
          />
          <NetworkGraph
            graph={graph}
            path={pathResult}
            selected={selected}
            onSelect={onSelectNode}
            heightClass="h-[290px]"
          />
        </Card>

        <Card className="p-5">
          <SectionTitle
            eyebrow="Recent queue"
            title="Latest documents"
            action={
              <button
                onClick={() => onNavigate("documents")}
                className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:text-cyan-200"
              >
                Manage all <Icon name="arrow" size={14} />
              </button>
            }
          />
          <div className="space-y-2.5">
            {documents.slice(0, 5).map((doc) => (
              <button
                key={doc.id}
                onClick={() => onOpenDocument(doc.id)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/[.05] bg-white/[.02] px-3.5 py-3 text-left transition hover:border-cyan-300/20 hover:bg-white/[.04]"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-slate-200">{doc.filename}</p>
                  <p className="mt-0.5 truncate text-[10px] text-slate-500">
                    {doc.fileType} · {doc.createdAt?.slice(0, 10) || "—"}
                  </p>
                </div>
                <StatusBadge status={doc.status} />
              </button>
            ))}
            {documents.length === 0 && (
              <p className="py-10 text-center text-xs text-slate-500">
                No documents yet. Upload a sample in Document Screening.
              </p>
            )}
          </div>
        </Card>
      </div>

      <Banner tone="cyan" icon="info">
        All dashboard counts and document breakdown percentages update live from your local SQLite
        database. Visit <b>Reports</b> to export a PDF or CSV summary.
      </Banner>
    </div>
  );
}
