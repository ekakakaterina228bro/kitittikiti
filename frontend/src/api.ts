import { Ticket, TicketStatus } from './types';

// получаем все тикеты
export async function fetchTickets(): Promise<Ticket[]> {
  const response = await fetch('http://localhost:8000/tickets');
  
  if (!response.ok) {
    throw new Error('Failed to fetch tickets');
  }
  
  return response.json();
}

// получаем один тикет
export async function fetchTicket(ticketId: number): Promise<Ticket> {
  const response = await fetch(`http://localhost:8000/tickets/${ticketId}`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch ticket');
  }
  
  return response.json();
}

// создаем новый тикет
export async function createTicket(
  userId: number,
  title: string,
  description: string
): Promise<Ticket> {
  const response = await fetch('http://localhost:8000/tickets', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId.toString()
    },
    body: JSON.stringify({ title, description })
  });
  
  if (!response.ok) {
    throw new Error('Failed to create ticket');
  }
  
  return response.json();
}

// добавляем комментарий
export async function addComment(
  userId: number,
  ticketId: number,
  text: string
): Promise<Ticket> {
  const response = await fetch(`http://localhost:8000/tickets/${ticketId}/comments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId.toString()
    },
    body: JSON.stringify({ text })
  });
  
  if (!response.ok) {
    throw new Error('Failed to add comment');
  }
  
  return response.json();
}

// меняем статус тикета
export async function changeTicketStatus(
  userId: number,
  ticketId: number,
  status: TicketStatus
): Promise<Ticket> {
  const response = await fetch(`http://localhost:8000/tickets/${ticketId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId.toString()
    },
    body: JSON.stringify({ status })
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to change status');
  }
  
  return response.json();
}
