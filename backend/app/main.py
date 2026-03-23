from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes.reconcile import router as reconcile_router
from app.api.routes.validate import router as validate_router

app = FastAPI(
    title="Clinical Data Reconciliation Engine API",
    version="1.0.0",
    description="Backend API for medication reconciliation and patient data quality validation",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(reconcile_router)
app.include_router(validate_router)


@app.get("/health")
def health_check():
    return {"status": "ok"}