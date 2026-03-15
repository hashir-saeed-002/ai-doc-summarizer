## AI Document Summarizer

Production-ready MVP AI web application that allows users to upload documents (PDF or TXT), summarizes them using an LLM, and returns a concise summary with metadata.

### Architecture Overview

- **Frontend**: Next.js + React + TailwindCSS
- **Backend**: FastAPI (Python) with modular services for document parsing and LLM summarization
- **AI Provider**: Local Ollama model (configurable)
- **Infrastructure**: Dockerized backend, deployable to Railway

High-level flow:

1. User uploads a document via the Next.js UI.
2. User selects a **summary style** (bullet points, executive summary, detailed).
3. Frontend sends the file and selected style to the FastAPI `/api/summarize` endpoint.
4. Backend validates and parses the document (PDF/TXT) into clean text.
5. Backend calls the LLM with a style-aware summarization prompt.
6. Backend returns JSON with the summary, word count, and summary length.
7. Frontend displays the result and allows the user to download the summary.

```text
    +-----------+        +------------------+        +------------------------+
    |  Browser  | -----> |  Next.js Frontend| -----> | FastAPI /api/summarize |
    +-----------+        +------------------+        +-----------+------------+
                                                               |
                                                               v
                                                    +------------------------+
                                                    |  Document Parser (PDF) |
                                                    |  + LLM Summarizer      |
                                                    +-----------+------------+
                                                               |
                                                               v
                                                      JSON summary response
```

### Tech Stack

- **Backend**: Python, FastAPI, Pydantic, pdfplumber, Ollama (via HTTP API)
- **Frontend**: Next.js, React, TailwindCSS
- **Deployment**: Docker, Railway

### Backend – Local Setup

1. **Create and activate a virtual environment** (recommended).
2. Navigate into the `backend` directory:

```bash
cd backend
pip install -r requirements.txt
```

3. Copy `.env.example` to `.env` and adjust your Ollama config if needed:

```bash
cp .env.example .env
```

4. Run the FastAPI app locally:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`, with docs at `http://localhost:8000/docs`.

### Docker – Backend

Build and run the backend container from the `backend` directory:

```bash
docker build -t ai-doc-summarizer-backend .
docker run -p 8000:8000 --env-file .env ai-doc-summarizer-backend
```

### Deployment on Railway (Backend)

- Create a new service from this repository, selecting the `backend` directory as the build context.
- Set `Dockerfile` as the deployment method.
- Add `OLLAMA_BASE_URL` and `OLLAMA_MODEL` as environment variables in Railway (or rely on defaults if you expose Ollama in the same way).
- Expose port `8000` as the web service port.

The frontend (Next.js + TailwindCSS) will be placed under a `frontend/` directory with its own setup and deployment instructions.

### Frontend – Local Setup

1. Navigate into the `frontend` directory:

```bash
cd frontend
npm install
```

2. Copy `.env.example` to `.env.local` (or `.env`) and adjust the API base URL if needed:

```bash
cp .env.example .env.local
```

3. Run the Next.js dev server:

```bash
npm run dev
```

Visit `http://localhost:3000` to access the UI. By default it calls the backend at `http://localhost:8000/api/summarize`.

