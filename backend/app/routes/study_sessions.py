from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.core.dependencies import get_current_user

from app.models.study_session import StudySession
from app.models.subject import Subject
from app.models.user import User

from app.schemas.study_session import (
    StudySessionCreate,
    StudySessionResponse
)


router = APIRouter(
    prefix="/study-sessions",
    tags=["Study Sessions"]
)


@router.post("/", response_model=StudySessionResponse)
def create_study_session(
    session_data: StudySessionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if session_data.subject_id is not None:
        subject = (
            db.query(Subject)
            .filter(
                Subject.id == session_data.subject_id,
                Subject.user_id == current_user.id
            )
            .first()
        )

        if subject is None:
            raise HTTPException(
                status_code=404,
                detail="Subject not found"
            )

    new_session = StudySession(
        user_id=current_user.id,
        subject_id=session_data.subject_id,
        topic=session_data.topic,
        start_time=session_data.start_time,
        end_time=session_data.end_time,
        duration=session_data.duration,
        notes=session_data.notes
    )

    db.add(new_session)
    db.commit()
    db.refresh(new_session)

    return new_session


@router.get("/", response_model=list[StudySessionResponse])
def get_study_sessions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return (
        db.query(StudySession)
        .filter(
            StudySession.user_id == current_user.id
        )
        .all()
    )


@router.get(
    "/{session_id}",
    response_model=StudySessionResponse
)
def get_study_session(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    session = (
        db.query(StudySession)
        .filter(
            StudySession.id == session_id,
            StudySession.user_id == current_user.id
        )
        .first()
    )

    if session is None:
        raise HTTPException(
            status_code=404,
            detail="Study session not found"
        )

    return session


@router.put(
    "/{session_id}",
    response_model=StudySessionResponse
)
def update_study_session(
    session_id: int,
    session_data: StudySessionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    session = (
        db.query(StudySession)
        .filter(
            StudySession.id == session_id,
            StudySession.user_id == current_user.id
        )
        .first()
    )

    if session is None:
        raise HTTPException(
            status_code=404,
            detail="Study session not found"
        )

    if session_data.subject_id is not None:
        subject = (
            db.query(Subject)
            .filter(
                Subject.id == session_data.subject_id,
                Subject.user_id == current_user.id
            )
            .first()
        )

        if subject is None:
            raise HTTPException(
                status_code=404,
                detail="Subject not found"
            )

    session.subject_id = session_data.subject_id
    session.topic = session_data.topic
    session.start_time = session_data.start_time
    session.end_time = session_data.end_time
    session.duration = session_data.duration
    session.notes = session_data.notes

    db.commit()
    db.refresh(session)

    return session


@router.delete("/{session_id}")
def delete_study_session(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    session = (
        db.query(StudySession)
        .filter(
            StudySession.id == session_id,
            StudySession.user_id == current_user.id
        )
        .first()
    )

    if session is None:
        raise HTTPException(
            status_code=404,
            detail="Study session not found"
        )

    db.delete(session)
    db.commit()

    return {
        "message": "Study session deleted successfully"
    }