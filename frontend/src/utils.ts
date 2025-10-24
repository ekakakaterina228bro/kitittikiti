import { TicketStatus } from './types';

// цвета для разных статусов
export function getStatusColor(status: TicketStatus): string {
  if (status === 'Open') {
    return '#4CAF50';
  } else if (status === 'InProgress') {
    return '#2196F3';
  } else if (status === 'Resolved') {
    return '#FF9800';
  } else if (status === 'Closed') {
    return '#9E9E9E';
  } else if (status === 'Cancelled') {
    return '#F44336';
  } else {
    return '#000000';
  }
}

// форматируем дату
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString('ru-RU');
}
