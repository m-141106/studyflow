from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db.database import Base, engine

from app.models.user import User
from app.models.subject import Subject
from app.models.task import Task
from app.models.exam import Exam
from app.models.study_session import StudySession

from app.routes.auth import router as auth_router
from app.routes.users import router as users_router
from app.routes.subjects import router as subjects_router
from app.routes.tasks import router as tasks_router
from app.routes.exams import router as exams_router
from app.routes.study_sessions import router as study_sessions_router

Base.metadata.create_all(bind=engine)

app = FastAPI()
app.include_router(users_router)
app.include_router(subjects_router)
app.include_router(tasks_router)
app.include_router(exams_router)
app.include_router(study_sessions_router)
app.include_router(auth_router)


app.add_middleware(
    CORSMiddleware,
    Best fix: dono origins allow kar do:

allow_origins=[
    "http://localhost:3000",
    "https://studyflow-plum-nine.vercel.app",
    "https://studyflow-madhura3.vercel.app",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "StudyOS Backend is running"}


@app.get("/api/test")
def test():
    return {"message": "Frontend can talk to FastAPI"}


@app.get("/api/db-test")
def database_test():
    try:
        with engine.connect() as connection:
            return {"message": "Database connected successfully"}
    except Exception as e:
        return {"error": str(e)}