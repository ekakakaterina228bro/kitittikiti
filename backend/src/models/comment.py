from datetime import datetime
from pydantic import BaseModel
from .user import User

class Comment(BaseModel):
    id: int
    text: str
    author: User
    createdAt: datetime
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }
