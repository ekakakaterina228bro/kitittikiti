from pydantic import BaseModel, EmailStr
from .enums import UserRole

class User(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: UserRole
    
    class Config:
        use_enum_values = True
