from datetime import datetime

from pydantic import BaseModel


class StudySessionCreate(BaseModel):
    topic: str | None = None
    start_time: datetime
    end_time: datetime | None = None
    duration: int | None = None
    notes: str | None = None
    subject_id: int | None = None


class StudySessionResponse(StudySessionCreate):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True