import React, { useState } from 'react';
import { createTicket } from '../api';
import { Ticket } from '../types';

interface CreateTicketFormProps {
  userId: number;
  onTicketCreated: (ticket: Ticket) => void;
}

export const CreateTicketForm: React.FC<CreateTicketFormProps> = ({ userId, onTicketCreated }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // проверяем что поля заполнены
    if (!title.trim() || !description.trim()) {
      setError('Заполните все поля');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const ticket = await createTicket(userId, title, description);
      onTicketCreated(ticket);
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка создания тикета');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Создать новый тикет</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Заголовок"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={styles.input}
          disabled={loading}
        />
        <textarea
          placeholder="Описание проблемы"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={styles.textarea}
          rows={3}
          disabled={loading}
        />
        {error && <div style={styles.error}>{error}</div>}
        <button type="submit" style={styles.button} disabled={loading}>
          {loading ? 'Создание...' : 'Создать тикет'}
        </button>
      </form>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: 'white',
    padding: '15px',
    marginBottom: '15px',
    border: '1px solid #ddd'
  },
  heading: {
    margin: '0 0 10px 0',
    fontSize: '18px'
  },
  input: {
    width: '100%',
    padding: '6px',
    marginBottom: '8px',
    fontSize: '16px',
    border: '1px solid #ccc',
    boxSizing: 'border-box' as const
  },
  textarea: {
    width: '100%',
    padding: '6px',
    marginBottom: '8px',
    fontSize: '16px',
    border: '1px solid #ccc',
    fontFamily: 'inherit',
    boxSizing: 'border-box' as const
  },
  button: {
    padding: '8px 16px',
    fontSize: '16px',
    backgroundColor: '#333',
    color: 'white',
    border: 'none',
    cursor: 'pointer'
  },
  error: {
    color: 'red',
    marginBottom: '8px',
    fontSize: '15px'
  }
};
