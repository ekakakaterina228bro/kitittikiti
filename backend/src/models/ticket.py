from datetime import datetime
from typing import List
from pydantic import BaseModel
from .user import User
from .comment import Comment
from .enums import TicketStatus

class Ticket(BaseModel):
    id: int
    title: str
    description: str
    status: TicketStatus
    createdAt: datetime
    createdBy: User
    comments: List[Comment] = []
    
    def addComment(self, comment):
        # добавляем комментарий в список
        self.comments.append(comment)
    
    def changeStatus(self, status):
        # меняем статус тикета
        self.status = status
    
    class Config:
        use_enum_values = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }
