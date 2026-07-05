from fastapi import FastAPI
from starlette.middleware.sessions import SessionMiddleware
from fastapi.middleware.cors import CORSMiddleware

from app.database.database import engine, Base
import app.database.model

from app.routers.claim import router as claim_router
from app.routers.auth import router as auth_router
from app.routers.insurance import router as insurance_router
from app.routers.policy import router as policy_router

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    SessionMiddleware,
    secret_key="mysecretkey123"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(insurance_router)
app.include_router(policy_router)
app.include_router(claim_router)


@app.get("/")
def home():
    return {
        "message": "Insurance Fraud API Running"
    }