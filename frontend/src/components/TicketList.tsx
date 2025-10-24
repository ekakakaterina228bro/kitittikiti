/**
 * Компонент для отображения списка тикетов.
 */

import React from 'react';
import { Ticket } from '../types';
import { getStatusColor, formatDate } from '../utils';

interface TicketListProps {
  tickets: Ticket[];
  onTicketClick: (ticket: Ticket) => void;
}

export const TicketList: React.FC<TicketListProps> = ({ tickets, onTicketClick }) => {
  if (tickets.length === 0) {
    return <div style={{ padding: '15px', color: '#666' }}>Нет тикетов</div>;
  }

  return (
    <div style={styles.list}>
      {tickets.map((ticket) => (
        <div
          key={ticket.id}
          style={styles.ticketCard}
          onClick={() => onTicketClick(ticket)}
        >
          <div style={styles.ticketHeader}>
            <h3 style={styles.ticketTitle}>#{ticket.id} {ticket.title}</h3>
            <span
              style={{
                ...styles.status,
                backgroundColor: getStatusColor(ticket.status)
              }}
            >
              {ticket.status}
            </span>
          </div>
          
          <p style={styles.description}>{ticket.description}</p>
          
          <div style={styles.ticketFooter}>
            <span>Автор: {ticket.createdBy.name}</span>
            <span>{formatDate(ticket.createdAt)}</span>
            <span>Комментариев: {ticket.comments.length}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

const styles = {
  list: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px'
  },
  ticketCard: {
    padding: '8px',
    border: '1px solid #ddd',
    cursor: 'pointer'
  },
  ticketHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '5px'
  },
  ticketTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: 'bold' as const
  },
  status: {
    padding: '2px 6px',
    color: 'white',
    fontSize: '13px'
  },
  description: {
    margin: '5px 0',
    fontSize: '15px'
  },
  ticketFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '13px',
    color: '#666'
  }
};
