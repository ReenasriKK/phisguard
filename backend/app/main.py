from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from loguru import logger
from app.api.scanner import router
from app.ml.model_loader import get_model
from app.config.settings import settings

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting PhishGuard AI...")
    get_model()
    logger.success("PhishGuard AI is ready! http://0.0.0.0:8000")
    yield
    logger.info("Shutting down...")

app = FastAPI(
    title="PhishGuard AI",
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)
