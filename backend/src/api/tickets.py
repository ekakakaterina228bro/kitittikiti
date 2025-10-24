from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from ..models import Ticket, TicketStatus
from ..services import ticket_service
from .users import get_user_by_id

router = APIRouter(prefix="/tickets", tags=["tickets"])

# модели запросов
class CreateTicketRequest(BaseModel):
    title: str
    description: str

class AddCommentRequest(BaseModel):
    text: str

class ChangeStatusRequest(BaseModel):
    status: TicketStatus


@router.post("", response_model=Ticket, status_code=201)
async def create_ticket(
    request: CreateTicketRequest,
    x_user_id: int = Header(..., alias="X-User-Id")  # получаем ID пользователя из заголовка
):
    # проверяем что пользователь существует
    user = await get_user_by_id(x_user_id)
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    # создаем тикет
    ticket = await ticket_service.createTicket(
        user=user,
        title=request.title,
        description=request.description
    )
    return ticket

@router.get("")
async def get_tickets():
    # возвращаем список всех тикетов
    tickets = await ticket_service.getTickets()
    return tickets

@router.get("/{ticket_id}")
async def get_ticket(ticket_id: int):
    # получаем конкретный тикет по ID
    ticket = await ticket_service.getTicketById(ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket


@router.post("/{ticket_id}/comments")
async def add_comment(
    ticket_id: int,
    request: AddCommentRequest,
    x_user_id: int = Header(..., alias="X-User-Id")
):
    # проверяем пользователя
    user = await get_user_by_id(x_user_id)
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    # проверяем тикет
    ticket = await ticket_service.getTicketById(ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    # добавляем комментарий
    await ticket_service.addComment(user=user, ticket=ticket, text=request.text)
    return ticket

@router.patch("/{ticket_id}/status")
async def change_status(
    ticket_id: int,
    request: ChangeStatusRequest,
    x_user_id: int = Header(..., alias="X-User-Id")
):
    # проверяем пользователя
    user = await get_user_by_id(x_user_id)
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    # проверяем тикет
    ticket = await ticket_service.getTicketById(ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    # меняем статус
    try:
        await ticket_service.changeStatus(user=user, ticket=ticket, status=request.status)
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return ticket
