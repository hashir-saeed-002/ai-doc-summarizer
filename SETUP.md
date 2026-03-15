## AI Document Summarizer – Full Setup Guide

This guide walks you from a clean machine to running the app locally and deploying both backend and frontend with Docker.

---

### 1. Prerequisites

- **Windows** (you are using Anaconda / `pymc` env)
- **Python** 3.11+ (via Anaconda is fine)
- **Node.js** 18+ and `npm`
- **Docker Desktop** installed and running
- **Ollama** installed with a local model (e.g. `llama3:8b`)

---

### 2. Start Ollama

1. Open a terminal where Ollama is installed.
2. Make sure the server is running (default `http://localhost:11434`):

```bash
ollama serve
```

3. Pull and test the model once:

```bash
ollama pull llama3:8b
ollama run llama3:8b
```

Stop the test run after confirming it works; Ollama just needs to stay running.

---

### 3. Backend (FastAPI + Ollama) – Local Run

You can use your existing Anaconda environment (e.g. `pymc`) or create a fresh one.

#### 3.1. Activate environment

In **Anaconda Prompt**:

```bash
conda activate pymc
```

*(Or replace `pymc` with another env name you prefer.)*

#### 3.2. Install backend dependencies

From the project root:

```bash
cd c:\FAST_2021\Projects\ai-doc-summarizer\backend
pip install -r requirements.txt
```

#### 3.3. Configure environment variables

Create your backend `.env` file:

```bash
copy .env.example .env
```

Open `.env` and confirm (or change) the Ollama settings:

```env
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3:8b
```

#### 3.4. Run the FastAPI server

Still in the `backend` folder:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Verify it is running:

- Open `http://localhost:8000/docs` in your browser.
- You should see the FastAPI Swagger UI with `/api/summarize`.

---

### 4. Frontend (Next.js + Tailwind) – Local Run

Open a **new** Anaconda Prompt window (backend should keep running):

#### 4.1. Activate environment

```bash
conda activate pymc
```

#### 4.2. Install frontend dependencies

From the project root:

```bash
cd c:\FAST_2021\Projects\ai-doc-summarizer\frontend
npm install
```

#### 4.3. Configure frontend API URL

Create your frontend env file:

```bash
copy .env.example .env.local
```

Ensure it points to your local backend:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

#### 4.4. Run the Next.js dev server

```bash
npm run dev
```

Open the UI at:

- `http://localhost:3000`

You should now be able to:

- Choose a **Summary style** (Executive / Bullet points / Detailed),
- Upload a PDF or TXT (≤ 5 MB),
- See the generated summary, word counts, and download the summary as `summary.txt`.

---

### 5. Run full stack with Docker Compose (recommended)

Use this if you prefer running both backend and frontend in Docker. Ollama must still run on the host so the backend container can call it.

#### 5.1. Create backend `.env`

**File:**  
`c:\FAST_2021\Projects\ai-doc-summarizer\backend\.env`

```powershell
Copy-Item "c:\FAST_2021\Projects\ai-doc-summarizer\backend\.env.example" "c:\FAST_2021\Projects\ai-doc-summarizer\backend\.env"
```

The `docker-compose.yml` overrides `OLLAMA_BASE_URL` to `http://host.docker.internal:11434` so the backend in Docker can reach Ollama on your machine. You usually do not need to change `.env` unless you want a different model.

#### 5.2. Create frontend `.env.production`

**File:**  
`c:\FAST_2021\Projects\ai-doc-summarizer\frontend\.env.production`

```powershell
Copy-Item "c:\FAST_2021\Projects\ai-doc-summarizer\frontend\.env.example" "c:\FAST_2021\Projects\ai-doc-summarizer\frontend\.env.production"
```

By default this uses:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

This is correct because the **browser** talks to the backend via your host on port 8000.

#### 5.3. Start full stack with Docker Compose

**Compose file:**  
`c:\FAST_2021\Projects\ai-doc-summarizer\docker-compose.yml`

```powershell
cd c:\FAST_2021\Projects\ai-doc-summarizer
docker compose up --build
```

Make sure `ollama serve` is running on the host first.

**URLs:**

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8000`

---

### 6. Docker Deployment – Backend (manual)

This builds and runs the backend as a container. Ollama can remain running on the host.

> Note: On Windows, ensure Docker Desktop is running and that the container can reach `http://host.docker.internal:11434` if necessary.

#### 5.1. Build backend image

From the `backend` directory:

```bash
cd c:\FAST_2021\Projects\ai-doc-summarizer\backend
docker build -t ai-doc-summarizer-backend .
```

#### 5.2. Configure backend env for Docker

If Ollama is running **on the host**, change `OLLAMA_BASE_URL` in `.env` to:

```env
OLLAMA_BASE_URL=http://host.docker.internal:11434
OLLAMA_MODEL=llama3:8b
```

> `host.docker.internal` is how a Docker container on Windows talks to the host machine.

#### 5.3. Run backend container

```bash
docker run -p 8000:8000 --env-file .env ai-doc-summarizer-backend
```

Check:

- `http://localhost:8000/docs` should now show the API served from the container.

---

### 7. Docker Deployment – Frontend (manual)

Here is a simple Dockerfile you can add under `frontend/` if you want to containerize the UI:

Create `frontend/Dockerfile`:

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./ 2>/dev/null || true
RUN npm install

COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/package.json ./package.json

RUN npm install --omit=dev

EXPOSE 3000

CMD ["npm", "start"]
```

#### 6.1. Build frontend image

From the `frontend` directory:

```bash
cd c:\FAST_2021\Projects\ai-doc-summarizer\frontend
docker build -t ai-doc-summarizer-frontend .
```

#### 6.2. Configure frontend env for Docker

If your backend container is running on the same host and exposed on port 8000, you can keep:

```env
NEXT_PUBLIC_API_BASE_URL=http://host.docker.internal:8000
```

Create `frontend/.env.production` with that value, or bake it into Docker with `ENV NEXT_PUBLIC_API_BASE_URL=...` in the Dockerfile.

#### 6.3. Run frontend container

```bash
docker run -p 3000:3000 ai-doc-summarizer-frontend
```

Open:

- `http://localhost:3000`

Your browser will talk to:

- Backend at `http://host.docker.internal:8000/api/summarize`
- Ollama at `http://host.docker.internal:11434` (from the backend container)

---

### 8. Summary of Commands

**Local dev (recommended for iteration):**

```bash
# Backend
conda activate pymc
cd backend
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Frontend (new terminal)
conda activate pymc
cd frontend
npm install
copy .env.example .env.local
npm run dev
```

**Docker (both services):**

```bash
# Backend
cd backend
docker build -t ai-doc-summarizer-backend .
docker run -p 8000:8000 --env-file .env ai-doc-summarizer-backend

# Frontend
cd ../frontend
docker build -t ai-doc-summarizer-frontend .
docker run -p 3000:3000 ai-doc-summarizer-frontend
```

With this, you have a complete path from zero to running locally and to containerized deployment for both backend and frontend.

