from datetime import datetime

from pydantic import BaseModel


class TaskCreate(BaseModel):
    title: str
    description: str | None = None
    status: str = "pending"
    priority: str = "medium"
    due_date: datetime | None = None
    subject_id: int | None = None


class TaskResponse(TaskCreate):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True