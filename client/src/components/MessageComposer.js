import React, { useState } from 'react';
import axios from 'axios';

function MessageComposer({ customers, selectedCustomers, onMessagesSent }) {
  const [messageTemplate, setMessageTemplate] = useState('');
  const [messageType, setMessageType] = useState('sms');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const getPreviewMessage = () => {
    if (selectedCustomers.length === 0) {
      return 'Select customers to see preview...';
    }
    const firstCustomer = customers.find(c => c.id === selectedCustomers[0]);
    if (!firstCustomer) return messageTemplate;
    return messageTemplate.replace(/\{name\}/g, firstCustomer.name);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (selectedCustomers.length === 0) {
      setError('Please select at least one customer');
      return;
    }

    if (!messageTemplate.trim()) {
      setError('Please enter a message');
      return;
    }

    try {
      setLoading(true);
      await axios.post('/api/send-messages', {
        customerIds: selectedCustomers,
        messageTemplate,
        messageType
      });

      setSuccess(`Message sent successfully to ${selectedCustomers.length} customer(s)!`);
      setMessageTemplate('');
      setTimeout(() => setSuccess(''), 5000);
      onMessagesSent();
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to send messages';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const selectedCustomersList = customers.filter(c => selectedCustomers.includes(c.id));

  return (
    <div className="message-composer">
      <h2>Send Messages to Multiple Customers</h2>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="form-group">
        <label htmlFor="messageType">Message Type</label>
        <select
          id="messageType"
          value={messageType}
          onChange={(e) => setMessageType(e.target.value)}
          disabled={loading}
        >
          <option value="sms">SMS Only</option>
          <option value="whatsapp">WhatsApp Only</option>
          <option value="both">SMS & WhatsApp</option>
        </select>
      </div>

      <div className="message-template-hint">
        💡 <strong>Tip:</strong> Use <code>{'{name}'}</code> in your message to personalize it with each customer's name.
        <br />
        Example: "Hello {'{name}'}, thanks for your business!"
      </div>

      <div className="form-group">
        <label htmlFor="messageTemplate">Custom Message</label>
        <textarea
          id="messageTemplate"
          value={messageTemplate}
          onChange={(e) => setMessageTemplate(e.target.value)}
          placeholder="Enter your custom message here. Use {name} to insert customer names."
          disabled={loading}
        />
        <small style={{ color: '#666', marginTop: '5px', display: 'block' }}>
          {messageTemplate.length} characters
        </small>
      </div>

      {selectedCustomersList.length > 0 && (
        <div className="selected-customers-list">
          <h4>Recipients ({selectedCustomersList.length})</h4>
          <div className="selected-customers-tags">
            {selectedCustomersList.map(customer => (
              <div key={customer.id} className="customer-tag">
                {customer.name} ({customer.phone_number})
              </div>
            ))}
          </div>
        </div>
      )}

      {messageTemplate && (
        <div className="message-preview">
          <h4>Message Preview (Sample)</h4>
          <p>{getPreviewMessage()}</p>
        </div>
      )}

      {selectedCustomers.length === 0 && (
        <div className="alert alert-info">
          📌 Please go to the "Customers" tab and select the customers you want to send messages to.
        </div>
      )}

      <button
        onClick={handleSend}
        className="btn btn-success"
        disabled={loading || selectedCustomers.length === 0}
        style={{ width: '100%', marginTop: '20px', padding: '15px' }}
      >
        {loading ? 'Sending...' : `Send Message to ${selectedCustomers.length} Customer(s)`}
      </button>
    </div>
  );
}

export default MessageComposer;
