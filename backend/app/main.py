from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router as api_router


def create_app() -> FastAPI:
    """
    Application factory for the FastAPI app.
    """
    app = FastAPI(
        title="AI Document Summarizer API",
        version="0.1.0",
        description="Backend API for summarizing uploaded documents using an LLM.",
    )

    # CORS configuration – in production, restrict allowed origins
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(api_router, prefix="/api")

    return app


app = create_app()

