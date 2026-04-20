from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

from .database import engine, Base
from .routers import users, pipeline, companies, meetings, signals, assistant

load_dotenv()

# Create all tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Substrata API",
    description="Backend for the Substrata sales intelligence dashboard",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:3000",
        os.getenv("FRONTEND_ORIGIN", "http://localhost:5173"),
    ],
    allow_origin_regex=r"http://localhost:\d+",   # covers any Vite port in dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(pipeline.router)
app.include_router(companies.router)
app.include_router(meetings.router)
app.include_router(signals.router)
app.include_router(assistant.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "Substrata API", "version": "0.1.0"}


@app.get("/health")
def health():
    return {"status": "healthy"}
