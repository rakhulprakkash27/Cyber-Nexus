import { Banner, Card, Icon } from "../components/ui";

export function HomePage({ dashboard, apiConnected, onNavigate }) {
  const features = [
    {
      icon: "network",
      tone: "bg-cyan-300/10 text-cyan-200",
      title: "Network Relationship Explorer",
      description:
        "Inspect interactive entity links, compute unweighted shortest paths with NetworkX, and group synthetic org units with DBSCAN clustering.",
      target: "network",
      cta: "Explore graph",
    },
    {
      icon: "file",
      tone: "bg-amber-300/10 text-amber-200",
      title: "Document Consistency Screening",
      description:
        "Upload PDF, PNG, JPEG, or TIFF samples with file-signature validation, SHA-256 duplicate detection, PDF text extraction, and optional OCR.",
      target: "documents",
      cta: "Open queue",
    },
    {
      icon: "shield",
      tone: "bg-emerald-300/10 text-emerald-200",
      title: "Human-in-the-Loop Review",
      description:
        "Every flagged item carries plain-language explanations and editable review notes. No person or document is ever auto-rejected.",
      target: "dashboard",
      cta: "View workspace",
    },
    {
      icon: "chart",
      tone: "bg-violet-300/10 text-violet-200",
      title: "Explainable Reports & Exports",
      description:
        "Generate downloadable PDF summary reports and CSV exports straight from the screening queue for audits and classroom walkthroughs.",
      target: "reports",
      cta: "Open reports",
    },
  ];

  const steps = [
    {
      step: "01",
      title: "Ingest & Validate",
      text: "Check file type, size limit (8 MB), binary signature, and compute a SHA-256 digest to catch exact duplicates before storage.",
    },
    {
      step: "02",
      title: "Extract & Analyze",
      text: "Read searchable PDF text or run optional Tesseract OCR. Apply heuristic date/field checks and cluster synthetic network entities.",
    },
    {
      step: "03",
      title: "Explain & Review",
      text: "Surface neutral review reasons, inspect shortest relationship paths, record analyst notes, and export a transparent PDF summary.",
    },
  ];

  return (
    <div className="space-y-12 pb-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[.08] bg-gradient-to-br from-[#0e1f35] via-[#0a1626] to-[#08121f] px-6 py-12 sm:px-10 sm:py-16 lg:px-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.25fr_0.9fr]">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[.08] px-3 py-1.5 text-[11px] font-medium text-cyan-200">
              <span className={`h-1.5 w-1.5 rounded-full ${apiConnected ? "bg-emerald-300" : "bg-amber-300"}`} />
              Educational &amp; Fictional-Data Screening Demo
            </div>
            <h1 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
              Explainable document screening &amp;{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300 bg-clip-text text-transparent">
                network intelligence
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-6 text-slate-300 sm:text-[15px]">
              TraceDesk brings together FastAPI, SQLite, NetworkX, scikit-learn DBSCAN, and a React
              workspace to demonstrate transparent, human-first review workflows — without opaque
              black-box scoring or automated rejections.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => onNavigate("dashboard")}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 text-xs font-semibold text-[#07111f] shadow-lg shadow-cyan-400/15 transition hover:bg-cyan-200"
              >
                Launch workspace
                <Icon name="arrow" size={15} />
              </button>
              <button
                onClick={() => onNavigate("network")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.04] px-5 py-3 text-xs font-medium text-slate-100 transition hover:bg-white/[.08]"
              >
                <Icon name="network" size={15} />
                Explore network map
              </button>
              <button
                onClick={() => onNavigate("documents")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-xs font-medium text-slate-300 transition hover:bg-white/[.05] hover:text-white"
              >
                <Icon name="upload" size={15} />
                Screen a document
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Card className="p-5">
              <p className="text-[11px] text-slate-400">Synthetic Entities</p>
              <p className="mt-2 text-3xl font-semibold text-white">
                {dashboard?.networkEntities ?? 8}
              </p>
              <p className="mt-1 text-[11px] text-cyan-300/80">Clustered via DBSCAN</p>
            </Card>
            <Card className="p-5">
              <p className="text-[11px] text-slate-400">Mapped Links</p>
              <p className="mt-2 text-3xl font-semibold text-white">
                {dashboard?.relationships ?? 9}
              </p>
              <p className="mt-1 text-[11px] text-violet-300/80">Shortest-path ready</p>
            </Card>
            <Card className="p-5">
              <p className="text-[11px] text-slate-400">Documents in Queue</p>
              <p className="mt-2 text-3xl font-semibold text-white">
                {dashboard?.documentCount ?? "—"}
              </p>
              <p className="mt-1 text-[11px] text-amber-200/80">SHA-256 deduplicated</p>
            </Card>
            <Card className="p-5">
              <p className="text-[11px] text-slate-400">Pending Review</p>
              <p className="mt-2 text-3xl font-semibold text-white">
                {dashboard?.needsReview ?? "—"}
              </p>
              <p className="mt-1 text-[11px] text-emerald-300/80">Human verified only</p>
            </Card>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section>
        <div className="mb-6">
          <p className="text-[10px] font-semibold uppercase tracking-[.22em] text-cyan-300/80">
            Platform modules
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
            Everything in one unified review website
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {features.map((item) => (
            <Card
              key={item.title}
              className="group flex flex-col justify-between p-6 transition hover:border-cyan-300/25"
            >
              <div>
                <div className={`grid h-11 w-11 place-items-center rounded-xl ${item.tone}`}>
                  <Icon name={item.icon} size={20} />
                </div>
                <h3 className="mt-4 text-base font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-xs leading-6 text-slate-400">{item.description}</p>
              </div>
              <button
                onClick={() => onNavigate(item.target)}
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 transition group-hover:translate-x-0.5 hover:text-cyan-200"
              >
                {item.cta}
                <Icon name="arrow" size={14} />
              </button>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section>
        <div className="mb-6">
          <p className="text-[10px] font-semibold uppercase tracking-[.22em] text-cyan-300/80">
            Workflow
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
            How the screening pipeline works
          </h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {steps.map((s) => (
            <Card key={s.step} className="p-6">
              <span className="inline-flex rounded-lg bg-white/[.06] px-2.5 py-1 font-mono text-xs font-semibold text-cyan-300">
                {s.step}
              </span>
              <h3 className="mt-4 text-sm font-semibold text-white">{s.title}</h3>
              <p className="mt-2 text-xs leading-6 text-slate-400">{s.text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Responsible use banner */}
      <Banner
        tone="amber"
        icon="shield"
        title="Responsible use & synthetic data notice"
      >
        All entities, relationships, and sample records in TraceDesk are fictional. Do not upload
        real identity documents. OCR and heuristic consistency signals can be inaccurate — a match
        is not proof of authenticity, and a mismatch is not proof of fraud. Human review is always
        required.
      </Banner>
    </div>
  );
}
