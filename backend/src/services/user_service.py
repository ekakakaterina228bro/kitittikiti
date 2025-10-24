"""
UserService для управления пользователями.
"""
from typing import Optional
from ..models import User, UserRole
from ..database import db


class UserService:
    """
    Сервис управления пользователями.
    """
    
    def create_user(self, name: str, email: str, role: UserRole) -> User:
        """
        Создать нового пользователя.
        """
        user_id = db.create_user(name, email, role.value)
        return User(
            id=user_id,
            name=name,
            email=email,
            role=role
        )
    
    def get_user_by_id(self, user_id: int) -> Optional[User]:
        """
        Получить пользователя по ID.
        """
        user_row = db.get_user_by_id(user_id)
        if not user_row:
            return None
        
        return User(
            id=user_row['id'],
            name=user_row['name'],
            email=user_row['email'],
            role=UserRole(user_row['role'])
        )
    
    def get_user_by_email(self, email: str) -> Optional[User]:
        """
        Получить пользователя по email.
        """
        user_row = db.get_user_by_email(email)
        if not user_row:
            return None
        
        return User(
            id=user_row['id'],
            name=user_row['name'],
            email=user_row['email'],
            role=UserRole(user_row['role'])
        )
    
    def get_or_create_user(self, name: str, email: str, role: UserRole) -> User:
        """
        Получить существующего пользователя или создать нового.
        """
        user = self.get_user_by_email(email)
        if user:
            return user
        return self.create_user(name, email, role)


# Глобальный экземпляр сервиса
user_service = UserService()
