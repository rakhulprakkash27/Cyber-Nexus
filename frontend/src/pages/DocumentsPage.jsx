import { useMemo, useRef, useState } from "react";
import { Banner, Card, Icon, StatusBadge } from "../components/ui";

export function DocumentsPage({
  documents,
  uploading,
  onUpload,
  onOpenDocument,
  onDownloadPdf,
  onDownloadCsv,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef(null);

  const counts = useMemo(() => {
    const map = { All: documents.length, Consistent: 0, Review: 0, Duplicate: 0 };
    for (const d of documents) {
      if (map[d.status] !== undefined) map[d.status] += 1;
    }
    return map;
  }, [documents]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((doc) => {
      const statusOk = statusFilter === "All" || doc.status === statusFilter;
      const queryOk =
        !q ||
        doc.filename.toLowerCase().includes(q) ||
        doc.notes?.toLowerCase().includes(q) ||
        doc.fileType?.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [documents, search, statusFilter]);

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onUpload(file);
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.22em] text-cyan-300/80">
            Document review
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Screening queue
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Upload fictional samples, search records, inspect extracted text, and record review decisions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={onDownloadCsv}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/[.05]"
          >
            <Icon name="download" size={14} /> CSV
          </button>
          <button
            onClick={onDownloadPdf}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/[.05]"
          >
            <Icon name="download" size={14} /> PDF
          </button>
        </div>
      </div>

      {/* Drag & Drop Upload Zone */}
      <Card
        className={`border-dashed p-6 transition ${
          dragging
            ? "border-cyan-300 bg-cyan-300/[.08]"
            : "border-white/15 bg-[#0d1929]/75 hover:border-cyan-300/35"
        }`}
      >
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className="flex flex-col items-center justify-between gap-4 sm:flex-row"
        >
          <div className="flex items-start gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-cyan-300/10 text-cyan-200">
              <Icon name="upload" size={22} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">
                {uploading ? "Analyzing document…" : "Drag & drop a sample document to screen"}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Accepts searchable PDF, PNG, JPEG, or TIFF up to 8 MB. Exact duplicates are flagged via SHA-256.
              </p>
            </div>
          </div>

          <div>
            <input
              ref={fileInput}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.tif,.tiff"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) onUpload(file);
              }}
            />
            <button
              disabled={uploading}
              onClick={() => fileInput.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-semibold text-[#07111f] transition hover:bg-cyan-200 disabled:opacity-50"
            >
              <Icon name="upload" size={14} />
              {uploading ? "Uploading…" : "Choose file"}
            </button>
          </div>
        </div>
      </Card>

      <Banner tone="amber" icon="alert">
        Do not upload real identity documents. OCR and heuristic checks can be inaccurate — confirm
        every extracted field independently against a trusted source.
      </Banner>

      {/* Filters + Search */}
      <Card className="p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {["All", "Consistent", "Review", "Duplicate"].map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  statusFilter === tab
                    ? "bg-cyan-300/15 text-cyan-200 ring-1 ring-cyan-300/25"
                    : "text-slate-400 hover:bg-white/[.05] hover:text-slate-200"
                }`}
              >
                {tab}
                <span className="rounded-md bg-white/[.07] px-1.5 py-0.5 text-[10px]">
                  {counts[tab] ?? 0}
                </span>
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Icon
              name="search"
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search filename, type, or notes…"
              className="w-full rounded-lg border border-white/10 bg-[#091421] py-2 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-300/40 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/[.07] text-[10px] uppercase tracking-[.14em] text-slate-500">
                <th className="py-3 pl-2 font-medium">Document name</th>
                <th className="py-3 font-medium">Type</th>
                <th className="py-3 font-medium">Review state</th>
                <th className="py-3 font-medium">Notes</th>
                <th className="py-3 font-medium">Created</th>
                <th className="py-3 pr-2 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc) => (
                <tr
                  key={doc.id}
                  onClick={() => onOpenDocument(doc.id)}
                  className="cursor-pointer border-b border-white/[.04] transition last:border-0 hover:bg-white/[.03]"
                >
                  <td className="py-3.5 pl-2">
                    <div className="flex items-center gap-2.5">
                      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/[.05] text-slate-300">
                        <Icon name="file" size={14} />
                      </div>
                      <span className="text-xs font-medium text-slate-100">{doc.filename}</span>
                    </div>
                  </td>
                  <td className="py-3.5 text-xs text-slate-400">{doc.fileType}</td>
                  <td className="py-3.5">
                    <StatusBadge status={doc.status} />
                  </td>
                  <td
                    className="max-w-[280px] truncate py-3.5 text-[11px] text-slate-400"
                    title={doc.notes}
                  >
                    {doc.notes || "No notes"}
                  </td>
                  <td className="py-3.5 text-[11px] text-slate-500">
                    {doc.createdAt?.slice(0, 10) || "—"}
                  </td>
                  <td className="py-3.5 pr-2 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDocument(doc.id);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] text-slate-200 hover:border-cyan-300/30 hover:text-cyan-200"
                    >
                      <Icon name="eye" size={13} /> Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="py-12 text-center text-xs text-slate-500">
              {documents.length === 0
                ? "No documents yet. Upload a fictional sample to begin."
                : "No documents match the current search or filter."}
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
