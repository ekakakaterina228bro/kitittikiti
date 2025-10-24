from datetime import datetime
from ..models import User, Ticket, Comment, TicketStatus, UserRole
from .notification_service import notification_service
from ..database import db

class TicketService:
    
    async def createTicket(self, user, title, description):
        created_at = datetime.now()
        
        # сохраняем тикет в базу
        ticket_id = db.create_ticket(
            title=title,
            description=description,
            status="Open",  # по умолчанию все тикеты открыты
            created_at=created_at.isoformat(),
            created_by_id=user.id
        )
        
        # создаем объект тикета
        ticket = Ticket(
            id=ticket_id,
            title=title,
            description=description,
            status=TicketStatus.Open,
            createdAt=created_at,
            createdBy=user,
            comments=[]
        )
        
        # отправляем уведомление пользователю
        await notification_service.sendEmail(
            to=user.email,
            message=f"Тикет #{ticket.id} '{ticket.title}' создан"
        )
        
        return ticket
    
    async def addComment(self, user, ticket, text):
        created_at = datetime.now()
        
        # сохраняем комментарий
        comment_id = db.create_comment(
            text=text,
            author_id=user.id,
            created_at=created_at.isoformat(),
            ticket_id=ticket.id
        )
        
        # создаем объект комментария
        comment = Comment(
            id=comment_id,
            text=text,
            author=user,
            createdAt=created_at
        )
        
        # добавляем в тикет
        ticket.addComment(comment)
        
        # уведомляем автора тикета если комментарий не от него
        if ticket.createdBy.id != user.id:
            await notification_service.sendPush(
                to=ticket.createdBy.email,
                message=f"Новый комментарий в тикете #{ticket.id} от {user.name}"
            )
        
        return comment
    
    async def changeStatus(self, user, ticket, status):
        # проверяем права (только саппорт может менять статус)
        if user.role != "SUPPORT":
            raise PermissionError("Только SUPPORT может изменять статус тикета")
        
        # проверяем что тикет не закрыт
        if ticket.status.value == "Closed" or ticket.status.value == "Cancelled":
            raise ValueError(f"Тикет в статусе {ticket.status.value} не может быть изменён")
        
        old_status = ticket.status
        
        # обновляем статус
        ticket.changeStatus(status)
        db.update_ticket_status(ticket.id, status.value)
        
        # отправляем уведомления пользователю
        await notification_service.sendEmail(
            to=ticket.createdBy.email,
            message=f"Статус тикета #{ticket.id} изменён: {old_status} -> {status}"
        )
        await notification_service.sendPush(
            to=ticket.createdBy.email,
            message=f"Тикет #{ticket.id} теперь в статусе: {status}"
        )
    
    async def getTickets(self):
        tickets = []
        ticket_rows = db.get_all_tickets()
        
        # проходимся по всем тикетам из базы
        for ticket_row in ticket_rows:
            # получаем автора тикета
            user_row = db.get_user_by_id(ticket_row['created_by_id'])
            user = User(
                id=user_row['id'],
                name=user_row['name'],
                email=user_row['email'],
                role=UserRole(user_row['role'])
            )
            
            # получаем комментарии для тикета
            comment_rows = db.get_comments_by_ticket_id(ticket_row['id'])
            comments = []
            for comment_row in comment_rows:
                # для каждого комментария получаем автора
                author_row = db.get_user_by_id(comment_row['author_id'])
                author = User(
                    id=author_row['id'],
                    name=author_row['name'],
                    email=author_row['email'],
                    role=UserRole(author_row['role'])
                )
                comments.append(Comment(
                    id=comment_row['id'],
                    text=comment_row['text'],
                    author=author,
                    createdAt=datetime.fromisoformat(comment_row['created_at'])
                ))
            
            # собираем тикет
            ticket = Ticket(
                id=ticket_row['id'],
                title=ticket_row['title'],
                description=ticket_row['description'],
                status=TicketStatus(ticket_row['status']),
                createdAt=datetime.fromisoformat(ticket_row['created_at']),
                createdBy=user,
                comments=comments
            )
            tickets.append(ticket)
        
        return tickets
    
    async def getTicketById(self, ticket_id):
        # получаем один тикет по ID
        ticket_row = db.get_ticket_by_id(ticket_id)
        if not ticket_row:
            return None
        
        # получаем автора
        user_row = db.get_user_by_id(ticket_row['created_by_id'])
        user = User(
            id=user_row['id'],
            name=user_row['name'],
            email=user_row['email'],
            role=UserRole(user_row['role'])
        )
        
        # получаем комментарии
        comment_rows = db.get_comments_by_ticket_id(ticket_row['id'])
        comments = []
        for comment_row in comment_rows:
            author_row = db.get_user_by_id(comment_row['author_id'])
            author = User(
                id=author_row['id'],
                name=author_row['name'],
                email=author_row['email'],
                role=UserRole(author_row['role'])
            )
            comments.append(Comment(
                id=comment_row['id'],
                text=comment_row['text'],
                author=author,
                createdAt=datetime.fromisoformat(comment_row['created_at'])
            ))
        
        # собираем тикет
        ticket = Ticket(
            id=ticket_row['id'],
            title=ticket_row['title'],
            description=ticket_row['description'],
            status=TicketStatus(ticket_row['status']),
            createdAt=datetime.fromisoformat(ticket_row['created_at']),
            createdBy=user,
            comments=comments
        )
        
        return ticket

# создаем экземпляр сервиса
ticket_service = TicketService()
