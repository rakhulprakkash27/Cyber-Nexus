import { Breakdown } from "../components/Charts";
import { Banner, Card, Icon, SectionTitle, StatusBadge } from "../components/ui";

export function ReportsPage({ dashboard, documents, onDownloadPdf, onDownloadCsv }) {
  const methods = [
    {
      title: "DBSCAN Clustering",
      badge: "scikit-learn",
      body: "Standardizes synthetic interaction volume, tenure, and demo score using StandardScaler, then clusters with eps=1.5 and min_samples=2. Cluster IDs are arbitrary groupings, not risk or guilt labels.",
    },
    {
      title: "Shortest-Path Analysis",
      badge: "NetworkX",
      body: "Builds an undirected graph of fictional entities and computes the shortest unweighted path between two selected nodes. Paths illustrate relationship hops only.",
    },
    {
      title: "Document Validation & Hashing",
      badge: "SHA-256",
      body: "Validates file extensions, MIME types, 8 MB size limit, and binary signatures (%PDF- / Pillow image format). Computes a SHA-256 digest to detect exact duplicate uploads.",
    },
    {
      title: "Text Extraction & Consistency",
      badge: "pypdf / Tesseract",
      body: "Reads searchable PDFs with pypdf and optionally invokes Tesseract OCR for images. Flags missing text, invalid or multiple dates, and conflicting repeated labeled fields for human review.",
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.22em] text-cyan-300/80">
            Reporting &amp; methodology
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Reports &amp; audit exports
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Export summary files from SQLite and review the exact algorithms behind TraceDesk signals.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={onDownloadCsv}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[.04] px-4 py-2.5 text-xs font-medium text-slate-100 hover:bg-white/[.08]"
          >
            <Icon name="download" size={14} /> Export CSV
          </button>
          <button
            onClick={onDownloadPdf}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-4 py-2.5 text-xs font-semibold text-[#07111f] hover:bg-cyan-200"
          >
            <Icon name="download" size={14} /> Download PDF report
          </button>
        </div>
      </div>

      {/* Export Cards */}
      <div className="grid gap-4 lg:grid-cols-[1fr_1.35fr]">
        <Card className="p-5">
          <SectionTitle
            eyebrow="Current snapshot"
            title="Queue breakdown"
            description="Included automatically in your PDF & CSV exports."
          />
          <Breakdown
            values={dashboard?.reviewBreakdown}
            totalDocs={dashboard?.documentCount}
          />
        </Card>

        <Card className="p-5">
          <SectionTitle
            eyebrow="Export formats"
            title="Available reports"
          />
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[.06] bg-white/[.02] p-4">
              <div>
                <p className="text-sm font-semibold text-white">PDF Demo Review Summary</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Formatted ReportLab table with disclaimer header, document type, review state, and notes.
                </p>
              </div>
              <button
                onClick={onDownloadPdf}
                className="shrink-0 rounded-lg border border-cyan-300/25 bg-cyan-300/10 px-3 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-300/20"
              >
                PDF
              </button>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[.06] bg-white/[.02] p-4">
              <div>
                <p className="text-sm font-semibold text-white">CSV Document Queue Export</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Machine-readable spreadsheet export with ID, filename, type, status, notes, and timestamp.
                </p>
              </div>
              <button
                onClick={onDownloadCsv}
                className="shrink-0 rounded-lg border border-white/15 bg-white/[.05] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/[.1]"
              >
                CSV
              </button>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[.06] bg-white/[.02] p-4">
              <div>
                <p className="text-sm font-semibold text-white">Print Current View</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Use your browser&apos;s print dialog to save a quick snapshot of this page.
                </p>
              </div>
              <button
                onClick={() => window.print()}
                className="shrink-0 rounded-lg border border-white/15 bg-white/[.05] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/[.1]"
              >
                Print
              </button>
            </div>
          </div>
        </Card>
      </div>

      {/* Preview Table */}
      <Card className="p-5">
        <SectionTitle
          eyebrow="Report preview"
          title={`Included records (${documents.length})`}
        />
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full min-w-[600px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/[.07] text-[10px] uppercase tracking-[.14em] text-slate-500">
                <th className="py-2.5 pl-2 font-medium">Filename</th>
                <th className="py-2.5 font-medium">Type</th>
                <th className="py-2.5 font-medium">State</th>
                <th className="py-2.5 font-medium">Note</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((d) => (
                <tr key={d.id} className="border-b border-white/[.04] last:border-0">
                  <td className="py-3 pl-2 text-xs font-medium text-slate-200">{d.filename}</td>
                  <td className="py-3 text-xs text-slate-400">{d.fileType}</td>
                  <td className="py-3">
                    <StatusBadge status={d.status} />
                  </td>
                  <td className="py-3 text-[11px] text-slate-400">{d.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Methodology */}
      <div>
        <h2 className="mb-3 text-base font-semibold text-white">Methodology &amp; transparency</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {methods.map((m) => (
            <Card key={m.title} className="p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white">{m.title}</h3>
                <span className="rounded-md bg-cyan-300/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                  {m.badge}
                </span>
              </div>
              <p className="mt-2.5 text-xs leading-6 text-slate-400">{m.body}</p>
            </Card>
          ))}
        </div>
      </div>

      <Banner tone="cyan" icon="shield" title="Built for explainability, not automated judgments">
        Connections reflect synthetic shared activity; clusters describe feature similarity. OCR and
        field checks surface questions for trained reviewers and cannot establish authenticity or fraud.
      </Banner>
    </div>
  );
}
