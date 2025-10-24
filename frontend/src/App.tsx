/**
 * Главный компонент приложения.
 */

import React, { useState, useEffect } from 'react';
import { fetchTickets } from './api';
import { Ticket, UserRole } from './types';
import { CreateTicketForm } from './components/CreateTicketForm';
import { TicketList } from './components/TicketList';
import { TicketDetails } from './components/TicketDetails';

// моковые пользователи для тестирования
const USERS = [
  { id: 1, name: 'Иван Иванов', role: 'REGULAR' as UserRole },
  { id: 2, name: 'Пётр Петров', role: 'REGULAR' as UserRole },
  { id: 3, name: 'Анна Сидорова', role: 'SUPPORT' as UserRole },
  { id: 4, name: 'Мария Кузнецова', role: 'SUPPORT' as UserRole }
];

function App() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [currentUser, setCurrentUser] = useState(USERS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTickets = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchTickets();
      setTickets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки тикетов');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleTicketCreated = (ticket: Ticket) => {
    setTickets([ticket, ...tickets]);
  };

  const handleTicketClick = (ticket: Ticket) => {
    setSelectedTicket(ticket);
  };

  const handleTicketUpdated = (updatedTicket: Ticket) => {
    setTickets(tickets.map(t => t.id === updatedTicket.id ? updatedTicket : t));
    setSelectedTicket(updatedTicket);
  };

  const handleCloseDetails = () => {
    setSelectedTicket(null);
  };

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <h1 style={styles.title}>Ticket Support System</h1>
        <div style={styles.userSelector}>
          <label htmlFor="user-select">Текущий пользователь: </label>
          <select
            id="user-select"
            value={currentUser.id}
            onChange={(e) => {
              const user = USERS.find(u => u.id === Number(e.target.value));
              if (user) setCurrentUser(user);
            }}
            style={styles.select}
          >
            {USERS.map(user => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.role})
              </option>
            ))}
          </select>
        </div>
      </header>

      <main style={styles.main}>
        <CreateTicketForm
          userId={currentUser.id}
          onTicketCreated={handleTicketCreated}
        />

        {loading && <div style={styles.loading}>Загрузка...</div>}
        {error && <div style={styles.error}>{error}</div>}

        <TicketList tickets={tickets} onTicketClick={handleTicketClick} />

        {selectedTicket && (
          <TicketDetails
            ticket={selectedTicket}
            userId={currentUser.id}
            userRole={currentUser.role}
            onTicketUpdated={handleTicketUpdated}
            onClose={handleCloseDetails}
          />
        )}
      </main>
    </div>
  );
}

const styles = {
  app: {
    minHeight: '100vh',
    backgroundColor: '#fafafa'
  },
  header: {
    backgroundColor: 'white',
    padding: '10px 15px',
    borderBottom: '1px solid #ddd',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: {
    margin: 0,
    fontSize: '22px'
  },
  userSelector: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '16px'
  },
  select: {
    padding: '4px',
    fontSize: '16px',
    border: '1px solid #ccc'
  },
  main: {
    maxWidth: '630px',
    margin: '0 auto',
    padding: '15px'
  },
  loading: {
    padding: '15px',
    color: '#666',
    fontSize: '16px'
  },
  error: {
    backgroundColor: '#fee',
    color: '#c00',
    padding: '8px',
    marginBottom: '10px',
    fontSize: '16px'
  }
};

export default App;
