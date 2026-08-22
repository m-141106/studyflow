from datetime import datetime

from pydantic import BaseModel


class SubjectCreate(BaseModel):
    name: str
    code: str | None = None
    color: str | None = None


class SubjectResponse(SubjectCreate):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True