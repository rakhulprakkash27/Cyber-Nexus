# TraceDesk

TraceDesk is a fictional-data demonstration of network relationship analysis and document consistency screening. It is designed for education and human review, not identity proofing, law enforcement, or decisions about real people.

## What is included

- Responsive React/Vite dashboard with overview charts, an interactive SVG relationship graph, path selection, and a document review queue.
- FastAPI service backed by SQLite, with sample records initialized on first start.
- Scikit-learn DBSCAN clustering over synthetic node features and NetworkX shortest-path analysis.
- Document upload with file validation, SHA-256 duplicate detection, PDF text extraction, and optional Tesseract OCR for images.
- Rule-based field consistency signals and PDF summary report generation.
- Results include reasons and review states; no person is labeled a criminal or automatically rejected.

The demo data is synthetic and fixed. Document consistency and OCR are heuristic: OCR can be inaccurate, a match is not proof of authenticity, and a mismatch is not proof of fraud. A trained reviewer must verify any result independently.

## Requirements

- Windows 10/11
- Python 3.10+ (tested with Python 3.12)
- Node.js 20.19+ (or 22.12+) and npm
- Optional: Tesseract OCR installed and available on `PATH` for image OCR. Without it, image uploads are saved with an explicit OCR-unavailable review note. Searchable PDF text extraction does not require Tesseract.

## Run on Windows

Open two PowerShell terminals in the project directory.

### 1. Start the API

```powershell
cd "C:\Users\LENOVO\OneDrive\Documents\AI-Based Fake Identity & Document Screening System\backend"
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

The API is at <http://127.0.0.1:8000>; interactive API documentation is at <http://127.0.0.1:8000/docs>. If PowerShell blocks activation, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` in that terminal, then activate again.

### 2. Start the frontend

```powershell
cd "C:\Users\LENOVO\OneDrive\Documents\AI-Based Fake Identity & Document Screening System\frontend"
npm install
npm run dev
```

Open the URL Vite prints (usually <http://localhost:5173>). Keep the API terminal running at the same time.

### Optional image OCR setup

Install Tesseract OCR for Windows and ensure `tesseract.exe` is on `PATH`, then restart the API terminal. OCR is opt-in per uploaded image and is not an authenticity check. The demo accepts PDF, PNG, JPEG, and TIFF files, up to 8 MB.

## API endpoints

- `GET /api/health`
- `GET /api/dashboard`
- `GET /api/network`
- `GET /api/network/clusters`
- `GET /api/network/path?source=...&target=...`
- `GET /api/documents`
- `POST /api/documents` (multipart field name: `file`)
- `GET /api/reports/summary.pdf`

The SQLite database and uploaded files are created under `backend/data/` on first run. Do not upload real identity documents: this project is not hardened for sensitive production data.

## Validation

From the project root:

```powershell
backend\.venv\Scripts\python.exe -m unittest discover -s backend\tests -v
cd frontend
npm run build
```

The Python test command uses the backend environment created in step 1. Tests cover clustering, path behavior, and document text consistency checks.
