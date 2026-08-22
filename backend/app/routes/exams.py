from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.core.dependencies import get_current_user

from app.models.exam import Exam
from app.models.subject import Subject
from app.models.user import User

from app.schemas.exam import (
    ExamCreate,
    ExamResponse
)


router = APIRouter(
    prefix="/exams",
    tags=["Exams"]
)


@router.post("/", response_model=ExamResponse)
def create_exam(
    exam: ExamCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if exam.subject_id is not None:
        subject = (
            db.query(Subject)
            .filter(
                Subject.id == exam.subject_id,
                Subject.user_id == current_user.id
            )
            .first()
        )

        if subject is None:
            raise HTTPException(
                status_code=404,
                detail="Subject not found"
            )

    new_exam = Exam(
        user_id=current_user.id,
        subject_id=exam.subject_id,
        name=exam.name,
        exam_date=exam.exam_date,
        syllabus=exam.syllabus,
        priority=exam.priority
    )

    db.add(new_exam)
    db.commit()
    db.refresh(new_exam)

    return new_exam


@router.get("/", response_model=list[ExamResponse])
def get_exams(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return (
        db.query(Exam)
        .filter(Exam.user_id == current_user.id)
        .all()
    )


@router.get("/{exam_id}", response_model=ExamResponse)
def get_exam(
    exam_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    exam = (
        db.query(Exam)
        .filter(
            Exam.id == exam_id,
            Exam.user_id == current_user.id
        )
        .first()
    )

    if exam is None:
        raise HTTPException(
            status_code=404,
            detail="Exam not found"
        )

    return exam


@router.put("/{exam_id}", response_model=ExamResponse)
def update_exam(
    exam_id: int,
    exam_data: ExamCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    exam = (
        db.query(Exam)
        .filter(
            Exam.id == exam_id,
            Exam.user_id == current_user.id
        )
        .first()
    )

    if exam is None:
        raise HTTPException(
            status_code=404,
            detail="Exam not found"
        )

    if exam_data.subject_id is not None:
        subject = (
            db.query(Subject)
            .filter(
                Subject.id == exam_data.subject_id,
                Subject.user_id == current_user.id
            )
            .first()
        )

        if subject is None:
            raise HTTPException(
                status_code=404,
                detail="Subject not found"
            )

    exam.subject_id = exam_data.subject_id
    exam.name = exam_data.name
    exam.exam_date = exam_data.exam_date
    exam.syllabus = exam_data.syllabus
    exam.priority = exam_data.priority

    db.commit()
    db.refresh(exam)

    return exam


@router.delete("/{exam_id}")
def delete_exam(
    exam_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    exam = (
        db.query(Exam)
        .filter(
            Exam.id == exam_id,
            Exam.user_id == current_user.id
        )
        .first()
    )

    if exam is None:
        raise HTTPException(
            status_code=404,
            detail="Exam not found"
        )

    db.delete(exam)
    db.commit()

    return {
        "message": "Exam deleted successfully"
    }