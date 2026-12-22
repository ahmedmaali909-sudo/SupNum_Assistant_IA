"""Minimal SupNum AI API entry point."""

from fastapi import FastAPI

app = FastAPI(title="SupNum AI")


@app.get("/")
def root():
    return {"message": "SupNum AI API is running"}


@app.get("/health")
def health():
    return {"status": "ok"}

