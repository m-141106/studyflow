from datetime import datetime

from pydantic import BaseModel


class ExamCreate(BaseModel):
    name: str
    exam_date: datetime
    syllabus: str | None = None
    priority: str = "medium"
    subject_id: int | None = None


class ExamResponse(ExamCreate):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True