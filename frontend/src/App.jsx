import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { DocumentModal } from "./components/DocumentModal";
import { Icon } from "./components/ui";
import { DashboardPage } from "./pages/DashboardPage";
import { DocumentsPage } from "./pages/DocumentsPage";
import { HomePage } from "./pages/HomePage";
import { NetworkPage } from "./pages/NetworkPage";
import { ReportsPage } from "./pages/ReportsPage";

const ROUTES = [
  { id: "home", label: "Home", icon: "home", subtitle: "Overview & capabilities" },
  { id: "dashboard", label: "Dashboard", icon: "grid", subtitle: "Workspace snapshot" },
  { id: "network", label: "Network map", icon: "network", subtitle: "Graph & clustering" },
  { id: "documents", label: "Documents", icon: "file", subtitle: "Screening queue" },
  { id: "reports", label: "Reports", icon: "chart", subtitle: "Exports & methodology" },
];

const VALID_ROUTE_IDS = new Set(ROUTES.map((r) => r.id));

function getRouteFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase();
  return VALID_ROUTE_IDS.has(hash) ? hash : "home";
}

function App() {
  const [route, setRoute] = useState(getRouteFromHash);
  const [dashboard, setDashboard] = useState(null);
  const [graph, setGraph] = useState(null);
  const [clusters, setClusters] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [selected, setSelected] = useState({ source: "n-101", target: "n-104" });
  const [pathResult, setPathResult] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [modalDoc, setModalDoc] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const navigate = useCallback((target) => {
    const next = VALID_ROUTE_IDS.has(target) ? target : "home";
    window.location.hash = `#/${next}`;
    setRoute(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(getRouteFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const loadData = useCallback(async () => {
    setError("");
    try {
      const [summary, networkData, clusterData, documentData] = await Promise.all([
        api.dashboard(),
        api.network(),
        api.clusters(),
        api.documents(),
      ]);
      setDashboard(summary);
      setGraph(networkData);
      setClusters(clusterData);
      setDocuments(documentData.documents || []);
      setApiConnected(true);
    } catch (e) {
      setApiConnected(false);
      setError(`${e.message}. Ensure the FastAPI server is running on port 8000.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!selected.source || !selected.target) {
      setPathResult(null);
      return;
    }
    api
      .shortestPath(selected.source, selected.target)
      .then(setPathResult)
      .catch((e) => setError(e.message));
  }, [selected]);

  async function handleUpload(file) {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setError("File exceeds the 8 MB demo limit.");
      return;
    }
    setUploading(true);
    setError("");
    setNotice("");
    try {
      const result = await api.uploadDocument(file);
      setNotice(`${result.filename}: ${result.consistency.explanation}`);
      await loadData();
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleOpenDocument(docId) {
    setModalLoading(true);
    setModalDoc(null);
    setError("");
    try {
      const fullDoc = await api.getDocument(docId);
      setModalDoc(fullDoc);
    } catch (e) {
      setError(e.message);
    } finally {
      setModalLoading(false);
    }
  }

  async function handleSaveDocument(docId, payload) {
    setError("");
    setNotice("");
    try {
      const updated = await api.updateDocument(docId, payload);
      setModalDoc(updated);
      setNotice(`Saved review update for ${updated.filename} (${updated.status}).`);
      await loadData();
      setModalDoc(null);
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleDeleteDocument(docId) {
    setError("");
    setNotice("");
    try {
      await api.deleteDocument(docId);
      setModalDoc(null);
      setNotice("Document removed from the demo database.");
      await loadData();
    } catch (e) {
      setError(e.message);
    }
  }

  const downloadPdf = () => {
    window.location.href = api.pdfReportUrl;
  };
  const downloadCsv = () => {
    window.location.href = api.csvReportUrl;
  };

  const activeRoute = ROUTES.find((r) => r.id === route) || ROUTES[0];

  return (
    <div className="min-h-screen bg-[#07111f] text-slate-200">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] flex-col border-r border-white/[.06] bg-[#091421] lg:flex">
        <button
          onClick={() => navigate("home")}
          className="flex h-[74px] items-center gap-3 border-b border-white/[.06] px-6 text-left transition hover:bg-white/[.02]"
        >
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-300/12 text-cyan-300 ring-1 ring-cyan-300/20">
            <Icon name="network" size={20} />
          </div>
          <div>
            <p className="text-[16px] font-semibold tracking-wide text-white">
              Trace<span className="text-cyan-300">Desk</span>
            </p>
            <p className="text-[9px] uppercase tracking-[.2em] text-slate-500">
              Screening platform
            </p>
          </div>
        </button>

        <div className="px-4 pt-6">
          <p className="mb-3 px-3 text-[9px] font-semibold uppercase tracking-[.22em] text-slate-600">
            Navigation
          </p>
          <nav className="space-y-1" aria-label="Primary navigation">
            {ROUTES.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition ${
                    active
                      ? "bg-cyan-300/[.11] font-medium text-cyan-200 ring-1 ring-cyan-300/20"
                      : "text-slate-400 hover:bg-white/[.04] hover:text-slate-100"
                  }`}
                >
                  <Icon name={item.icon} size={16} />
                  <span>{item.label}</span>
                  {item.id === "documents" && (
                    <span className="ml-auto rounded-md bg-white/[.07] px-1.5 py-0.5 text-[10px] text-slate-300">
                      {documents.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto space-y-3 p-4">
          <div className="rounded-xl border border-white/[.06] bg-white/[.025] p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-200">
              <Icon name="shield" size={14} className="text-emerald-300" />
              Demo environment
            </div>
            <p className="mt-1.5 text-[10px] leading-4 text-slate-500">
              Fictional records only. All signals are advisory and require human verification.
            </p>
          </div>
          <div className="flex items-center gap-2.5 px-2">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-indigo-400/15 text-[11px] font-semibold text-indigo-200">
              TD
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-200">Analyst Workspace</p>
              <p className="text-[9px] text-slate-500">Local demo mode</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-[240px]">
        <header className="sticky top-0 z-20 flex h-[66px] items-center justify-between border-b border-white/[.06] bg-[#07111f]/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("home")}
              className="grid h-8 w-8 place-items-center rounded-lg bg-cyan-300/10 text-cyan-300 lg:hidden"
              aria-label="Go to home"
            >
              <Icon name="network" size={17} />
            </button>
            <div>
              <p className="text-[10px] text-slate-500">
                TraceDesk <span className="mx-1.5 text-slate-700">/</span>
                <span className="text-slate-300">{activeRoute.label}</span>
              </p>
              <p className="text-xs font-medium text-slate-200">{activeRoute.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] sm:inline-flex ${
                apiConnected
                  ? "border-emerald-400/20 bg-emerald-400/[.07] text-emerald-300"
                  : "border-rose-400/20 bg-rose-400/[.07] text-rose-200"
              }`}
            >
              <i
                className={`h-1.5 w-1.5 rounded-full ${
                  apiConnected ? "bg-emerald-300" : "bg-rose-300"
                }`}
              />
              API {apiConnected ? "connected" : "offline"}
            </span>
            <button
              onClick={loadData}
              title="Refresh data from API"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[.08] px-2.5 py-1.5 text-[11px] text-slate-300 hover:bg-white/[.05]"
            >
              <Icon name="refresh" size={13} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <div className="grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-[#142239] text-[10px] font-semibold text-cyan-200">
              AN
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 pb-24 pt-7 sm:px-7 lg:px-9 lg:pb-12">
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-rose-400/25 bg-rose-400/[.08] px-4 py-3 text-xs text-rose-200"
            >
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Dismiss error">
                <Icon name="close" size={14} />
              </button>
            </div>
          )}
          {notice && (
            <div
              role="status"
              className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-emerald-400/25 bg-emerald-400/[.07] px-4 py-3 text-xs text-emerald-200"
            >
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Dismiss message">
                <Icon name="close" size={14} />
              </button>
            </div>
          )}

          {route === "home" && (
            <HomePage
              dashboard={dashboard}
              apiConnected={apiConnected}
              onNavigate={navigate}
            />
          )}

          {route === "dashboard" && (
            <DashboardPage
              dashboard={dashboard}
              graph={graph}
              pathResult={pathResult}
              selected={selected}
              onSelectNode={(id) =>
                setSelected((s) => ({
                  ...s,
                  [s.source === id ? "target" : "source"]: id,
                }))
              }
              documents={documents}
              loading={loading}
              onNavigate={navigate}
              onOpenDocument={handleOpenDocument}
              onDownloadPdf={downloadPdf}
            />
          )}

          {route === "network" && (
            <NetworkPage
              graph={graph}
              clusters={clusters}
              pathResult={pathResult}
              selected={selected}
              setSelected={setSelected}
            />
          )}

          {route === "documents" && (
            <DocumentsPage
              documents={documents}
              uploading={uploading}
              onUpload={handleUpload}
              onOpenDocument={handleOpenDocument}
              onDownloadPdf={downloadPdf}
              onDownloadCsv={downloadCsv}
            />
          )}

          {route === "reports" && (
            <ReportsPage
              dashboard={dashboard}
              documents={documents}
              onDownloadPdf={downloadPdf}
              onDownloadCsv={downloadCsv}
            />
          )}

          <footer className="mt-8 flex flex-col justify-between gap-3 border-t border-white/[.06] pt-5 text-[11px] text-slate-500 sm:flex-row">
            <span>
              TraceDesk · Synthetic dataset · Educational demonstration of explainable screening
            </span>
            <div className="flex flex-wrap gap-4">
              {ROUTES.map((r) => (
                <button
                  key={r.id}
                  onClick={() => navigate(r.id)}
                  className="hover:text-cyan-300"
                >
                  {r.label}
                </button>
              ))}
            </div>
          </footer>
        </main>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-white/[.08] bg-[#091421]/95 px-1 py-2 backdrop-blur-lg lg:hidden"
        >
          {ROUTES.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center gap-1 py-1 text-[9px] transition ${
                route === item.id ? "text-cyan-200" : "text-slate-500"
              }`}
            >
              <Icon name={item.icon} size={17} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <DocumentModal
        doc={modalDoc}
        loading={modalLoading}
        onClose={() => {
          setModalDoc(null);
          setModalLoading(false);
        }}
        onSave={handleSaveDocument}
        onDelete={handleDeleteDocument}
      />
    </div>
  );
}

export default App;
