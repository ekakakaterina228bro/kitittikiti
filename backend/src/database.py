import sqlite3
from pathlib import Path

# путь к файлу базы данных
DB_PATH = Path(__file__).parent.parent / "tickets.db"

def get_connection():
    # подключаемся к базе SQLite
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row  # чтобы можно было обращаться по имени колонки
    return conn


def init_database():
    # создание таблиц при запуске приложения
    conn = get_connection()
    cursor = conn.cursor()
    
    # таблица пользователей
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            role TEXT NOT NULL
        )
    """)
    
    # таблица тикетов
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS tickets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            created_by_id INTEGER NOT NULL
        )
    """)
    
    # таблица комментариев
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            text TEXT NOT NULL,
            author_id INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            ticket_id INTEGER NOT NULL
        )
    """)
    
    conn.commit()
    conn.close()


class Database:
    # класс для работы с базой данных
    
    def create_user(self, name, email, role):
        # создаем нового пользователя
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO users (name, email, role) VALUES (?, ?, ?)",
            (name, email, role)
        )
        user_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return user_id
    
    def get_user_by_id(self, user_id):
        # получаем пользователя по ID
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
        row = cursor.fetchone()
        conn.close()
        if row:
            return dict(row)
        return None
    
    def get_user_by_email(self, email):
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
        row = cursor.fetchone()
        conn.close()
        if row:
            return dict(row)
        return None
    
    def get_all_users(self):
        # список всех пользователей
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users")
        rows = cursor.fetchall()
        conn.close()
        return [dict(row) for row in rows]
    
    def create_ticket(self, title, description, status, created_at, created_by_id):
        # создание нового тикета
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """INSERT INTO tickets (title, description, status, created_at, created_by_id)
               VALUES (?, ?, ?, ?, ?)""",
            (title, description, status, created_at, created_by_id)
        )
        ticket_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return ticket_id
    
    def get_ticket_by_id(self, ticket_id):
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,))
        row = cursor.fetchone()
        conn.close()
        if row:
            return dict(row)
        return None
    
    def get_all_tickets(self):
        # получаем все тикеты, сортируем по дате создания
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM tickets ORDER BY created_at DESC")
        rows = cursor.fetchall()
        conn.close()
        return [dict(row) for row in rows]
    
    def update_ticket_status(self, ticket_id, status):
        # обновляем статус тикета
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE tickets SET status = ? WHERE id = ?",
            (status, ticket_id)
        )
        conn.commit()
        conn.close()
    
    def create_comment(self, text, author_id, created_at, ticket_id):
        # добавляем комментарий к тикету
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """INSERT INTO comments (text, author_id, created_at, ticket_id)
               VALUES (?, ?, ?, ?)""",
            (text, author_id, created_at, ticket_id)
        )
        comment_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return comment_id
    
    def get_comments_by_ticket_id(self, ticket_id):
        # получаем все комментарии для конкретного тикета
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT * FROM comments WHERE ticket_id = ? ORDER BY created_at ASC",
            (ticket_id,)
        )
        rows = cursor.fetchall()
        conn.close()
        return [dict(row) for row in rows]

# создаем экземпляр класса для использования в других модулях
db = Database()
