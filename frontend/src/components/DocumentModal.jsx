import { useEffect, useState } from "react";
import { Icon, StatusBadge } from "../components/ui";

export function DocumentModal({ doc, loading, onClose, onSave, onDelete }) {
  const [status, setStatus] = useState(doc?.status || "Review");
  const [notes, setNotes] = useState(doc?.notes || "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (doc) {
      setStatus(doc.status);
      setNotes(doc.notes || "");
    }
  }, [doc]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!doc && !loading) return null;

  async function handleSave() {
    setSaving(true);
    try {
      await onSave(doc.id, { status, notes });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${doc.filename}" from the demo database?`)) return;
    setDeleting(true);
    try {
      await onDelete(doc.id);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Document review details"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0d1929] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {loading || !doc ? (
          <p className="py-12 text-center text-sm text-slate-400">Loading document details…</p>
        ) : (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-white/[.07] pb-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={doc.status} />
                  <span className="text-[11px] text-slate-500">
                    {doc.fileType} · {doc.id}
                  </span>
                </div>
                <h2 className="mt-2 truncate text-lg font-semibold text-white">{doc.filename}</h2>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Created {doc.createdAt?.replace("T", " ").replace("Z", " UTC") || "—"}
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close document details"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-white/[.07] hover:text-white"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            {doc.sha256 && (
              <div className="rounded-xl border border-white/[.06] bg-[#07111f] px-3.5 py-2.5">
                <p className="text-[10px] uppercase tracking-wider text-slate-500">SHA-256 Digest</p>
                <p className="mt-1 break-all font-mono text-[11px] text-slate-300">{doc.sha256}</p>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-slate-300">
                  Human review status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#091421] px-3 py-2.5 text-xs text-slate-100 focus:border-cyan-300/40 focus:outline-none"
                >
                  <option value="Consistent">Consistent</option>
                  <option value="Review">Review</option>
                  <option value="Duplicate">Duplicate</option>
                </select>
              </div>
              <div className="rounded-lg border border-amber-300/15 bg-amber-300/[.04] px-3 py-2 text-[11px] leading-4 text-amber-100/80">
                Updating status logs a manual reviewer judgment. Verify extracted values independently.
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-slate-300">
                Reviewer notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Document your verification findings or follow-up questions…"
                className="w-full rounded-lg border border-white/10 bg-[#091421] px-3 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-300/40 focus:outline-none"
              />
            </div>

            <div>
              <p className="mb-1.5 text-[11px] font-medium text-slate-300">
                Extracted text preview
              </p>
              <div className="max-h-48 overflow-y-auto rounded-xl border border-white/[.06] bg-[#07111f] p-3 font-mono text-[11px] leading-5 text-slate-300 whitespace-pre-wrap">
                {doc.extractedText?.trim()
                  ? doc.extractedText
                  : "No extracted text stored for this record (e.g., seeded demo record or OCR unavailable)."}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-4">
              <button
                onClick={handleDelete}
                disabled={deleting || saving}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-xs font-medium text-rose-200 hover:bg-rose-400/20 disabled:opacity-50"
              >
                <Icon name="trash" size={14} />
                {deleting ? "Deleting…" : "Delete record"}
              </button>
              <div className="flex gap-2">
                <button
                  onClick={onClose}
                  className="rounded-lg border border-white/10 px-4 py-2 text-xs text-slate-300 hover:bg-white/[.05]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || deleting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-300 px-4 py-2 text-xs font-semibold text-[#07111f] hover:bg-cyan-200 disabled:opacity-50"
                >
                  <Icon name="check" size={14} />
                  {saving ? "Saving…" : "Save review"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
