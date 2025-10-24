from typing import Optional
from ..models import User, UserRole
from ..services.user_service import user_service


def init_test_users():
    # создаем тестовых пользователей при запуске
    test_users = [
        {"name": "Иван Иванов", "email": "ivan@example.com", "role": "REGULAR"},
        {"name": "Пётр Петров", "email": "petr@example.com", "role": "REGULAR"},
        {"name": "Анна Сидорова", "email": "anna@example.com", "role": "SUPPORT"},
        {"name": "Мария Кузнецова", "email": "maria@example.com", "role": "SUPPORT"},
    ]
    
    for user_data in test_users:
        user_service.get_or_create_user(
            name=user_data["name"],
            email=user_data["email"],
            role=UserRole(user_data["role"])
        )


async def get_user_by_id(user_id: int) -> Optional[User]:
    # получаем пользователя по ID
    return user_service.get_user_by_id(user_id)
