// типы для приложения
export enum UserRole {
  REGULAR = 'REGULAR',
  SUPPORT = 'SUPPORT'
}

export enum TicketStatus {
  Open = 'Open',
  InProgress = 'InProgress',
  Resolved = 'Resolved',
  Closed = 'Closed',
  Cancelled = 'Cancelled'
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface Comment {
  id: number;
  text: string;
  author: User;
  createdAt: string;
}

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  createdAt: string;
  createdBy: User;
  comments: Comment[];
}
