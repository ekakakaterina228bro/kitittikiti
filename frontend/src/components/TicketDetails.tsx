/**
 * Компонент для отображения деталей тикета и управления им.
 */

import React, { useState } from 'react';
import { Ticket, TicketStatus, UserRole } from '../types';
import { addComment, changeTicketStatus } from '../api';
import { getStatusColor, formatDate } from '../utils';

interface TicketDetailsProps {
  ticket: Ticket;
  userId: number;
  userRole: UserRole;
  onTicketUpdated: (ticket: Ticket) => void;
  onClose: () => void;
}

export const TicketDetails: React.FC<TicketDetailsProps> = ({
  ticket,
  userId,
  userRole,
  onTicketUpdated,
  onClose
}) => {
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!commentText.trim()) {
      setError('Введите текст комментария');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const updatedTicket = await addComment(userId, ticket.id, commentText);
      onTicketUpdated(updatedTicket);
      setCommentText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка добавления комментария');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: TicketStatus) => {
    setLoading(true);
    setError(null);

    try {
      const updatedTicket = await changeTicketStatus(userId, ticket.id, newStatus);
      onTicketUpdated(updatedTicket);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка изменения статуса');
    } finally {
      setLoading(false);
    }
  };

  // только саппорт может менять статусы, и не у закрытых тикетов
  const canChangeStatus = userRole === 'SUPPORT' &&
    ticket.status !== 'Closed' &&
    ticket.status !== 'Cancelled';

  // доступные статусы для изменения
  const availableStatuses: any[] = [
    'InProgress',
    'Resolved',
    'Closed',
    'Cancelled'
  ].filter(status => status !== ticket.status);

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <div>
            <h3 style={styles.title}>#{ticket.id} {ticket.title}</h3>
            <span style={{ ...styles.status, backgroundColor: getStatusColor(ticket.status) }}>
              {ticket.status}
            </span>
          </div>
          <button onClick={onClose} style={styles.closeButton}>✕</button>
        </div>

        <div style={styles.section}>
          <strong>Описание:</strong>
          <p style={{ margin: '3px 0' }}>{ticket.description}</p>
        </div>

        <div style={styles.section}>
          <div><strong>Автор:</strong> {ticket.createdBy.name}</div>
          <div><strong>Создан:</strong> {formatDate(ticket.createdAt)}</div>
        </div>

        {canChangeStatus && (
          <div style={styles.section}>
            <strong>Изменить статус:</strong>
            <div style={styles.statusButtons}>
              {availableStatuses.map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status)}
                  style={{ ...styles.statusButton, backgroundColor: getStatusColor(status) }}
                  disabled={loading}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        )}

        <div style={styles.section}>
          <strong>Комментарии ({ticket.comments.length})</strong>
          <div style={{ marginTop: '8px' }}>
            {ticket.comments.length === 0 ? (
              <p style={{ color: '#666', fontSize: '12px' }}>Нет комментариев</p>
            ) : (
              ticket.comments.map((comment) => (
                <div key={comment.id} style={styles.comment}>
                  <div style={styles.commentHeader}>
                    <strong>{comment.author.name}</strong>
                    <span style={{ fontSize: '10px', color: '#666' }}>
                      {formatDate(comment.createdAt)}
                    </span>
                  </div>
                  <div>{comment.text}</div>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <strong>Добавить комментарий</strong>
          <form onSubmit={handleAddComment}>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Комментарий..."
              style={styles.textarea}
              rows={2}
              disabled={loading}
            />
            {error && <div style={styles.error}>{error}</div>}
            <button type="submit" style={styles.button} disabled={loading}>
              {loading ? 'Отправка...' : 'Отправить'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modal: {
    backgroundColor: 'white',
    border: '1px solid #ccc',
    padding: '15px',
    maxWidth: '420px',
    maxHeight: '80vh',
    overflow: 'auto',
    width: '90%'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '10px',
    paddingBottom: '8px',
    borderBottom: '1px solid #ddd'
  },
  title: {
    margin: 0,
    fontSize: '20px'
  },
  status: {
    padding: '2px 6px',
    color: 'white',
    fontSize: '13px'
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '22px',
    cursor: 'pointer'
  },
  section: {
    marginBottom: '10px',
    paddingBottom: '8px',
    borderBottom: '1px solid #eee',
    fontSize: '16px'
  },
  statusButtons: {
    display: 'flex',
    gap: '6px',
    marginTop: '6px'
  },
  statusButton: {
    padding: '4px 8px',
    border: 'none',
    color: 'white',
    cursor: 'pointer',
    fontSize: '14px'
  },
  comment: {
    backgroundColor: '#f5f5f5',
    padding: '6px',
    marginBottom: '6px',
    fontSize: '15px'
  },
  commentHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '3px',
    fontSize: '14px'
  },
  textarea: {
    padding: '4px',
    fontSize: '16px',
    border: '1px solid #ccc',
    width: '100%',
    fontFamily: 'inherit'
  },
  button: {
    padding: '6px 12px',
    fontSize: '16px',
    backgroundColor: '#333',
    color: 'white',
    border: 'none',
    cursor: 'pointer',
    marginTop: '6px'
  },
  error: {
    color: 'red',
    fontSize: '15px'
  }
};
