import React, { useState, useEffect } from 'react';
import axios from 'axios';

function MessageHistory() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMessages();
    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchMessages, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/messages');
      setMessages(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching messages:', err);
      setError('Failed to fetch message history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const getStatusBadgeClass = (status) => {
    return `status-badge status-${status}`;
  };

  const getTypeBadgeClass = (type) => {
    return `message-type-badge type-${type}`;
  };

  if (loading && messages.length === 0) {
    return <div className="message-history"><p>Loading message history...</p></div>;
  }

  return (
    <div className="message-history">
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Message History</h2>
        <button
          className="btn btn-primary"
          onClick={fetchMessages}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {messages.length === 0 ? (
        <p className="empty-state">No messages sent yet.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="messages-table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Phone Number</th>
                <th>Message</th>
                <th>Type</th>
                <th>Status</th>
                <th>Sent At</th>
              </tr>
            </thead>
            <tbody>
              {messages.map(message => (
                <tr key={message.id}>
                  <td>{message.name}</td>
                  <td>{message.phone_number}</td>
                  <td style={{ maxWidth: '300px', wordBreak: 'break-word' }}>
                    {message.message}
                  </td>
                  <td>
                    <span className={getTypeBadgeClass(message.message_type)}>
                      {message.message_type === 'sms' ? '📱 SMS' : '💬 WhatsApp'}
                    </span>
                  </td>
                  <td>
                    <span className={getStatusBadgeClass(message.status)}>
                      {message.status.charAt(0).toUpperCase() + message.status.slice(1)}
                    </span>
                  </td>
                  <td>{formatDate(message.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ marginTop: '20px', color: '#666', fontSize: '0.9em' }}>
        Total messages: <strong>{messages.length}</strong>
      </div>
    </div>
  );
}

export default MessageHistory;
