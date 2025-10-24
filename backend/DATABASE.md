# База данных SQLite3

## Описание

Backend теперь использует SQLite3 базу данных для хранения данных вместо in-memory хранилища.

## Структура базы данных

### Таблица `users`
- `id` - INTEGER PRIMARY KEY AUTOINCREMENT
- `name` - TEXT NOT NULL
- `email` - TEXT NOT NULL UNIQUE
- `role` - TEXT NOT NULL (REGULAR | SUPPORT)

### Таблица `tickets`
- `id` - INTEGER PRIMARY KEY AUTOINCREMENT
- `title` - TEXT NOT NULL
- `description` - TEXT NOT NULL
- `status` - TEXT NOT NULL (Open | InProgress | Resolved | Closed | Cancelled)
- `created_at` - TEXT NOT NULL (ISO format)
- `created_by_id` - INTEGER NOT NULL (FOREIGN KEY -> users.id)

### Таблица `comments`
- `id` - INTEGER PRIMARY KEY AUTOINCREMENT
- `text` - TEXT NOT NULL
- `author_id` - INTEGER NOT NULL (FOREIGN KEY -> users.id)
- `created_at` - TEXT NOT NULL (ISO format)
- `ticket_id` - INTEGER NOT NULL (FOREIGN KEY -> tickets.id)

## Файл базы данных

База данных хранится в файле `backend/tickets.db`, который автоматически создается при первом запуске приложения.

Файл базы данных добавлен в `.gitignore` и не будет коммититься в репозиторий.

## Инициализация

При запуске приложения:
1. Автоматически создается файл базы данных `tickets.db` (если его нет)
2. Создаются необходимые таблицы
3. Инициализируются тестовые пользователи:
   - Иван Иванов (REGULAR)
   - Пётр Петров (REGULAR)
   - Анна Сидорова (SUPPORT)
   - Мария Кузнецова (SUPPORT)

## Модули

### `src/database.py`
Модуль для работы с SQLite3:
- `init_database()` - инициализация схемы БД
- `Database` класс с методами для CRUD операций
- `db` - глобальный экземпляр Database

### `src/services/user_service.py`
Сервис для управления пользователями:
- `create_user()` - создание пользователя
- `get_user_by_id()` - получение по ID
- `get_user_by_email()` - получение по email
- `get_or_create_user()` - получить или создать

### Обновленные модули
- `src/services/ticket_service.py` - использует БД вместо in-memory хранилища
- `src/api/users.py` - использует user_service
- `src/main.py` - вызывает init_database() при старте

## Запуск

```bash
cd backend
python -m uvicorn src.main:app --reload
```

База данных будет создана автоматически при первом запуске.
