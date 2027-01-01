from __future__ import annotations

import csv
import hashlib
import io
import os
import re
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import networkx as nx
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from PIL import Image, UnidentifiedImageError
from pypdf import PdfReader
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from sklearn.cluster import DBSCAN
from sklearn.preprocessing import StandardScaler

BASE_DIR = Path(__file__).resolve().parents[1]
_default_data_dir = Path("/tmp/tracedesk-data") if os.environ.get("VERCEL") else BASE_DIR / "data"
DATA_DIR = Path(os.environ.get("TRACEDISK_DATA_DIR", str(_default_data_dir)))
UPLOAD_DIR = DATA_DIR / "uploads"
DB_PATH = DATA_DIR / "tracedesk.sqlite3"
MAX_UPLOAD_BYTES = 8 * 1024 * 1024
ALLOWED_TYPES = {
    ".pdf": "application/pdf",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".tif": "image/tiff",
    ".tiff": "image/tiff",
}

NODES = [
    {"id": "n-101", "label": "Northstar Lab", "kind": "Research", "x": 17, "y": 28, "volume": 8, "tenure": 6, "risk": 0.21},
    {"id": "n-102", "label": "Cedar Systems", "kind": "Vendor", "x": 38, "y": 19, "volume": 7, "tenure": 5, "risk": 0.33},
    {"id": "n-103", "label": "Orbit Archive", "kind": "Records", "x": 61, "y": 31, "volume": 4, "tenure": 9, "risk": 0.14},
    {"id": "n-104", "label": "Bluejay Office", "kind": "Operations", "x": 83, "y": 20, "volume": 3, "tenure": 4, "risk": 0.38},
    {"id": "n-105", "label": "Maple Works", "kind": "Vendor", "x": 27, "y": 65, "volume": 8, "tenure": 7, "risk": 0.24},
    {"id": "n-106", "label": "Lumen Registry", "kind": "Records", "x": 51, "y": 75, "volume": 5, "tenure": 8, "risk": 0.18},
    {"id": "n-107", "label": "Pinecone Group", "kind": "Operations", "x": 74, "y": 62, "volume": 4, "tenure": 3, "risk": 0.42},
    {"id": "n-108", "label": "Silverline Unit", "kind": "Research", "x": 90, "y": 77, "volume": 2, "tenure": 2, "risk": 0.29},
]

EDGES = [
    {"source": "n-101", "target": "n-102", "weight": 4, "type": "shared project"},
    {"source": "n-102", "target": "n-103", "weight": 2, "type": "data exchange"},
    {"source": "n-103", "target": "n-104", "weight": 3, "type": "shared project"},
    {"source": "n-101", "target": "n-105", "weight": 2, "type": "contract"},
    {"source": "n-105", "target": "n-106", "weight": 4, "type": "data exchange"},
    {"source": "n-106", "target": "n-107", "weight": 3, "type": "shared project"},
    {"source": "n-107", "target": "n-108", "weight": 1, "type": "contract"},
    {"source": "n-102", "target": "n-105", "weight": 1, "type": "shared project"},
    {"source": "n-103", "target": "n-106", "weight": 2, "type": "data exchange"},
]

SAMPLE_DOCUMENTS = [
    ("doc-001", "Sample vendor form A.pdf", "PDF", "Consistent", "Name and date fields align with demo profile.", "2026-12-24T10:12:00Z"),
    ("doc-002", "Sample registry note B.png", "PNG", "Review", "OCR confidence is not available in this seeded sample.", "2026-12-23T15:40:00Z"),
    ("doc-003", "Sample vendor form C.pdf", "PDF", "Duplicate", "Exact file digest matches Sample vendor form A.pdf.", "2026-12-22T09:05:00Z"),
]

_cors_origins = [
    origin.strip()
    for origin in os.environ.get(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
app = FastAPI(title="TraceDesk API", version="1.0.0", description="Fictional-data network and document review demo")
app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["*"],
)


def db_connection() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute(
        """CREATE TABLE IF NOT EXISTS documents (
            id TEXT PRIMARY KEY, filename TEXT NOT NULL, file_type TEXT NOT NULL,
            status TEXT NOT NULL, notes TEXT NOT NULL, created_at TEXT NOT NULL,
            sha256 TEXT, extracted_text TEXT NOT NULL DEFAULT ''
        )"""
    )
    count = connection.execute("SELECT COUNT(*) FROM documents").fetchone()[0]
    if count == 0:
        connection.executemany(
            """INSERT INTO documents (id, filename, file_type, status, notes, created_at, sha256, extracted_text)
               VALUES (?, ?, ?, ?, ?, ?, ?, '')""",
            [(doc[0], doc[1], doc[2], doc[3], doc[4], doc[5], f"demo-{doc[0]}") for doc in SAMPLE_DOCUMENTS],
        )
        connection.commit()
    return connection


def initialize_db() -> None:
    with db_connection():
        pass


@app.on_event("startup")
def startup() -> None:
    initialize_db()
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def get_graph() -> nx.Graph:
    graph = nx.Graph()
    graph.add_nodes_from((node["id"], node) for node in NODES)
    graph.add_edges_from((edge["source"], edge["target"], edge) for edge in EDGES)
    return graph


def cluster_nodes() -> dict[str, int]:
    features = [[node["volume"], node["tenure"], node["risk"]] for node in NODES]
    normalized = StandardScaler().fit_transform(features)
    labels = DBSCAN(eps=1.5, min_samples=2).fit_predict(normalized)
    return {node["id"]: int(label) for node, label in zip(NODES, labels)}


def check_consistency(text: str) -> tuple[str, str]:
    normalized = re.sub(r"\s+", " ", text).strip()
    if not normalized:
        return "Review", "No readable text was extracted; manual review is required."
    date_values = re.findall(r"\b(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b", normalized)
    if any(not _valid_date(value) for value in date_values):
        return "Review", "At least one date field could not be parsed consistently."
    if len(set(date_values)) > 1:
        return "Review", "Multiple different date values were found; verify the intended date field."
    labeled_fields = re.findall(
        r"(?im)^\s*(reference|registration(?:\s+(?:id|number|no))?|document(?:\s+(?:id|number|no))?|issue date|expiry date|expiration date)\s*[:#-]\s*(.+?)\s*$",
        text,
    )
    observed: dict[str, set[str]] = {}
    for field, value in labeled_fields:
        observed.setdefault(re.sub(r"\s+", " ", field).strip().lower(), set()).add(value.strip().casefold())
    inconsistent = [field for field, values in observed.items() if len(values) > 1]
    if inconsistent:
        return "Review", f"Conflicting repeated field(s): {', '.join(inconsistent)}. Verify against an independently trusted source."
    return "Review", "Text was extracted. No reference profile is configured, so field consistency needs human review."


def _valid_date(value: str) -> bool:
    formats = ("%Y-%m-%d", "%Y/%m/%d", "%m/%d/%Y", "%d/%m/%Y", "%m/%d/%y", "%d/%m/%y")
    return any(_try_date(value, date_format) for date_format in formats)


def _try_date(value: str, date_format: str) -> bool:
    try:
        datetime.strptime(value, date_format)
        return True
    except ValueError:
        return False


def _extract_text(path: Path, extension: str) -> tuple[str, str | None]:
    if extension == ".pdf":
        try:
            reader = PdfReader(str(path))
            return "\n".join(page.extract_text() or "" for page in reader.pages), None
        except Exception as exc:
            raise HTTPException(status_code=422, detail=f"Could not read PDF: {exc}") from exc
    try:
        import pytesseract

        with Image.open(path) as image:
            return pytesseract.image_to_string(image), None
    except (ImportError, OSError, UnidentifiedImageError):
        return "", "Tesseract OCR is unavailable or the image could not be decoded; manual review is required."
    except Exception as exc:
        if "tesseract" in str(exc).lower():
            return "", "Tesseract OCR is unavailable; manual review is required."
        raise HTTPException(status_code=422, detail=f"Could not process image: {exc}") from exc


def _document_dict(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "filename": row["filename"],
        "fileType": row["file_type"],
        "status": row["status"],
        "notes": row["notes"],
        "createdAt": row["created_at"],
        "hasExtractedText": bool(row["extracted_text"]),
    }


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "TraceDesk API"}


class DocumentUpdate(BaseModel):
    status: str | None = Field(default=None)
    notes: str | None = Field(default=None, max_length=2000)


VALID_STATUSES = {"Consistent", "Review", "Duplicate"}


@app.get("/api/dashboard")
def dashboard() -> dict[str, Any]:
    with db_connection() as connection:
        rows = connection.execute("SELECT status, COUNT(*) AS cnt FROM documents GROUP BY status").fetchall()
    counts = {row["status"]: int(row["cnt"]) for row in rows}
    document_count = sum(counts.values())
    review_count = counts.get("Review", 0) + counts.get("Duplicate", 0)
    total_for_pct = document_count or 1
    breakdown = [
        {"label": "Consistent", "count": counts.get("Consistent", 0), "value": round(counts.get("Consistent", 0) / total_for_pct * 100)},
        {"label": "Review", "count": counts.get("Review", 0), "value": round(counts.get("Review", 0) / total_for_pct * 100)},
        {"label": "Duplicate", "count": counts.get("Duplicate", 0), "value": round(counts.get("Duplicate", 0) / total_for_pct * 100)},
    ]
    return {
        "networkEntities": len(NODES),
        "relationships": len(EDGES),
        "documentCount": document_count,
        "needsReview": review_count,
        "consistentCount": counts.get("Consistent", 0),
        "monthlyActivity": [
            {"month": "Jul", "records": 28, "reviews": 8},
            {"month": "Aug", "records": 34, "reviews": 11},
            {"month": "Sep", "records": 31, "reviews": 9},
            {"month": "Oct", "records": 46, "reviews": 14},
            {"month": "Nov", "records": 53, "reviews": 12},
            {"month": "Dec", "records": 62 + max(document_count - 3, 0), "reviews": 16 + max(review_count - 2, 0)},
        ],
        "reviewBreakdown": breakdown,
        "notice": "All names and records are fictional demo data. Results are advisory and require human review.",
    }


@app.get("/api/network")
def network() -> dict[str, Any]:
    labels = cluster_nodes()
    return {
        "nodes": [{**node, "cluster": labels[node["id"]]} for node in NODES],
        "edges": EDGES,
        "clustering": {"method": "DBSCAN", "features": ["interaction volume", "tenure", "demo risk score"], "epsilon": 1.5},
    }


@app.get("/api/network/clusters")
def clusters() -> dict[str, Any]:
    labels = cluster_nodes()
    groups: dict[int, list[str]] = {}
    for node_id, label in labels.items():
        groups.setdefault(label, []).append(node_id)
    return {
        "method": "DBSCAN",
        "clusters": [{"id": key, "entityIds": values, "size": len(values)} for key, values in groups.items()],
        "explanation": "DBSCAN groups nodes using standardized interaction volume, tenure, and synthetic risk values. Cluster IDs are arbitrary, not risk labels.",
    }


@app.get("/api/network/path")
def shortest_path(source: str, target: str) -> dict[str, Any]:
    known_ids = {node["id"] for node in NODES}
    if source not in known_ids or target not in known_ids:
        raise HTTPException(status_code=400, detail="Choose a source and target from the listed demo entities.")
    graph = get_graph()
    if not nx.has_path(graph, source, target):
        return {"found": False, "path": [], "hops": None, "explanation": "No relationship path exists in the demo graph."}
    path = nx.shortest_path(graph, source=source, target=target)
    return {
        "found": True,
        "path": path,
        "hops": max(len(path) - 1, 0),
        "explanation": "Shortest unweighted path based only on the fictional relationships shown; this does not imply wrongdoing.",
    }


@app.get("/api/documents")
def list_documents() -> dict[str, Any]:
    with db_connection() as connection:
        rows = connection.execute("SELECT * FROM documents ORDER BY created_at DESC").fetchall()
    return {"documents": [_document_dict(row) for row in rows]}


@app.get("/api/documents/{doc_id}")
def get_document(doc_id: str) -> dict[str, Any]:
    with db_connection() as connection:
        row = connection.execute("SELECT * FROM documents WHERE id = ?", (doc_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Document not found.")
    return {
        **_document_dict(row),
        "sha256": row["sha256"],
        "extractedText": row["extracted_text"][:10000],
    }


@app.patch("/api/documents/{doc_id}")
def update_document(doc_id: str, payload: DocumentUpdate) -> dict[str, Any]:
    if payload.status is None and payload.notes is None:
        raise HTTPException(status_code=400, detail="Provide status or notes to update.")
    if payload.status is not None and payload.status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Status must be one of: {', '.join(sorted(VALID_STATUSES))}.")
    with db_connection() as connection:
        row = connection.execute("SELECT * FROM documents WHERE id = ?", (doc_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Document not found.")
        new_status = payload.status if payload.status is not None else row["status"]
        new_notes = payload.notes.strip() if payload.notes is not None else row["notes"]
        connection.execute(
            "UPDATE documents SET status = ?, notes = ? WHERE id = ?",
            (new_status, new_notes, doc_id),
        )
        updated = connection.execute("SELECT * FROM documents WHERE id = ?", (doc_id,)).fetchone()
    return {
        **_document_dict(updated),
        "sha256": updated["sha256"],
        "extractedText": updated["extracted_text"][:10000],
    }


@app.delete("/api/documents/{doc_id}")
def delete_document(doc_id: str) -> dict[str, str]:
    with db_connection() as connection:
        row = connection.execute("SELECT id, file_type FROM documents WHERE id = ?", (doc_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Document not found.")
        connection.execute("DELETE FROM documents WHERE id = ?", (doc_id,))
    for ext in ALLOWED_TYPES:
        candidate = UPLOAD_DIR / f"{doc_id}{ext}"
        if candidate.exists():
            candidate.unlink(missing_ok=True)
    return {"deleted": doc_id}


@app.post("/api/documents")
async def upload_document(file: UploadFile = File(...)) -> dict[str, Any]:
    filename = Path(file.filename or "").name
    extension = Path(filename).suffix.lower()
    if not filename or extension not in ALLOWED_TYPES:
        raise HTTPException(status_code=415, detail="Upload a PDF, PNG, JPEG, or TIFF file.")
    content = await file.read(MAX_UPLOAD_BYTES + 1)
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="File exceeds the 8 MB demo limit.")
    if file.content_type and file.content_type not in (ALLOWED_TYPES[extension], "application/octet-stream"):
        raise HTTPException(status_code=415, detail="File extension and content type do not match.")
    if extension == ".pdf":
        if not content.startswith(b"%PDF-"):
            raise HTTPException(status_code=422, detail="The file does not have a valid PDF signature.")
    else:
        expected_format = "JPEG" if extension in (".jpg", ".jpeg") else "TIFF" if extension in (".tif", ".tiff") else "PNG"
        try:
            with Image.open(io.BytesIO(content)) as image:
                if image.format != expected_format:
                    raise HTTPException(status_code=422, detail="The image content does not match its file extension.")
                image.verify()
        except UnidentifiedImageError as exc:
            raise HTTPException(status_code=422, detail="The uploaded image could not be decoded.") from exc

    digest = hashlib.sha256(content).hexdigest()
    with db_connection() as connection:
        duplicate = connection.execute("SELECT filename FROM documents WHERE sha256 = ?", (digest,)).fetchone()
        if duplicate:
            raise HTTPException(status_code=409, detail=f"Exact duplicate of {duplicate['filename']}; no second copy was stored.")

    safe_id = f"doc-{uuid.uuid4().hex[:10]}"
    destination = UPLOAD_DIR / f"{safe_id}{extension}"
    destination.write_bytes(content)
    try:
        text, extraction_note = _extract_text(destination, extension)
        status, consistency_note = check_consistency(text)
        if extraction_note:
            notes = extraction_note
            status = "Review"
        else:
            notes = consistency_note
        created_at = datetime.now(timezone.utc).isoformat(timespec="seconds")
        file_type = extension.removeprefix(".").upper()
        with db_connection() as connection:
            connection.execute(
                """INSERT INTO documents (id, filename, file_type, status, notes, created_at, sha256, extracted_text)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (safe_id, filename, file_type, status, notes, created_at, digest, text),
            )
            row = connection.execute("SELECT * FROM documents WHERE id = ?", (safe_id,)).fetchone()
        return {**_document_dict(row), "extractedText": text[:5000], "consistency": {"status": status, "explanation": notes}}
    except Exception:
        destination.unlink(missing_ok=True)
        raise


@app.get("/api/reports/summary.pdf")
def summary_report() -> StreamingResponse:
    with db_connection() as connection:
        documents = connection.execute(
            "SELECT filename, file_type, status, notes FROM documents ORDER BY created_at DESC"
        ).fetchall()
    stream = io.BytesIO()
    document = SimpleDocTemplate(stream, pagesize=letter, title="TraceDesk Demo Review Summary")
    styles = getSampleStyleSheet()
    story = [
        Paragraph("TraceDesk — Demo Review Summary", styles["Title"]),
        Spacer(1, 10),
        Paragraph(
            "Fictional demonstration data only. This report is not an identity verification, fraud finding, or criminal assessment.",
            styles["BodyText"],
        ),
        Spacer(1, 16),
    ]
    rows = [["Document", "Type", "Review state", "Note"]]
    rows.extend([[r["filename"], r["file_type"], r["status"], Paragraph(r["notes"], styles["BodyText"])] for r in documents])
    table = Table(rows, colWidths=[135, 55, 75, 265], repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#12213a")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#dce4ef")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f5f8fc")]),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
    ]))
    story.append(table)
    document.build(story)
    stream.seek(0)
    return StreamingResponse(
        stream,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="tracedesk-demo-report.pdf"'},
    )


@app.get("/api/reports/summary.csv")
def summary_csv() -> StreamingResponse:
    with db_connection() as connection:
        documents = connection.execute(
            "SELECT id, filename, file_type, status, notes, created_at FROM documents ORDER BY created_at DESC"
        ).fetchall()
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["ID", "Filename", "Type", "Review State", "Notes", "Created At"])
    for r in documents:
        writer.writerow([r["id"], r["filename"], r["file_type"], r["status"], r["notes"], r["created_at"]])
    buffer.seek(0)
    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="tracedesk-demo-report.csv"'},
    )
