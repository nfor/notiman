import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import CustomerForm from './components/CustomerForm';
import CustomerList from './components/CustomerList';
import MessageComposer from './components/MessageComposer';
import MessageHistory from './components/MessageHistory';

function App() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [activeTab, setActiveTab] = useState('customers');
  const [loading, setLoading] = useState(false);

  // Fetch customers on load
  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/customers');
      setCustomers(response.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
      alert('Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerAdded = (newCustomer) => {
    setCustomers([newCustomer, ...customers]);
  };

  const handleCustomerDeleted = async (id) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await axios.delete(`/api/customers/${id}`);
        setCustomers(customers.filter(c => c.id !== id));
        setSelectedCustomers(selectedCustomers.filter(cId => cId !== id));
        alert('Customer deleted successfully');
      } catch (error) {
        console.error('Error deleting customer:', error);
        alert('Failed to delete customer');
      }
    }
  };

  const handleSelectCustomer = (customerId) => {
    setSelectedCustomers(prev => {
      if (prev.includes(customerId)) {
        return prev.filter(id => id !== customerId);
      } else {
        return [...prev, customerId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedCustomers.length === customers.length) {
      setSelectedCustomers([]);
    } else {
      setSelectedCustomers(customers.map(c => c.id));
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>📱 Notiman - Messaging App</h1>
        <p>Send SMS and WhatsApp messages to your customers</p>
      </header>

      <nav className="tabs">
        <button
          className={`tab ${activeTab === 'customers' ? 'active' : ''}`}
          onClick={() => setActiveTab('customers')}
        >
          Customers
        </button>
        <button
          className={`tab ${activeTab === 'send' ? 'active' : ''}`}
          onClick={() => setActiveTab('send')}
        >
          Send Messages
        </button>
        <button
          className={`tab ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          Message History
        </button>
      </nav>

      <main className="content">
        {activeTab === 'customers' && (
          <div className="tab-content">
            <div className="split-view">
              <div className="left-panel">
                <h2>Add New Customer</h2>
                <CustomerForm onCustomerAdded={handleCustomerAdded} />
              </div>
              <div className="right-panel">
                <h2>Your Customers ({customers.length})</h2>
                {loading ? (
                  <p>Loading customers...</p>
                ) : customers.length === 0 ? (
                  <p className="empty-state">No customers yet. Add one to get started!</p>
                ) : (
                  <>
                    <div className="selection-controls">
                      <button
                        className="btn btn-secondary"
                        onClick={handleSelectAll}
                      >
                        {selectedCustomers.length === customers.length
                          ? 'Deselect All'
                          : 'Select All'}
                      </button>
                      <span className="selection-count">
                        {selectedCustomers.length} selected
                      </span>
                    </div>
                    <CustomerList
                      customers={customers}
                      selectedCustomers={selectedCustomers}
                      onSelectCustomer={handleSelectCustomer}
                      onDeleteCustomer={handleCustomerDeleted}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'send' && (
          <div className="tab-content">
            <MessageComposer
              customers={customers}
              selectedCustomers={selectedCustomers}
              onMessagesSent={fetchCustomers}
            />
          </div>
        )}

        {activeTab === 'history' && (
          <div className="tab-content">
            <MessageHistory />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
