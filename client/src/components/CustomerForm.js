import React, { useState } from 'react';
import axios from 'axios';

function CustomerForm({ onCustomerAdded }) {
  const [formData, setFormData] = useState({
    name: '',
    phone_number: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim() || !formData.phone_number.trim()) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post('/api/customers', formData);
      onCustomerAdded(response.data);
      setFormData({ name: '', phone_number: '' });
      alert('Customer added successfully!');
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to add customer';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="alert alert-error">{error}</div>}
      
      <div className="form-group">
        <label htmlFor="name">Customer Name</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter customer name"
          disabled={loading}
        />
      </div>

      <div className="form-group">
        <label htmlFor="phone_number">Phone Number</label>
        <input
          type="tel"
          id="phone_number"
          name="phone_number"
          value={formData.phone_number}
          onChange={handleChange}
          placeholder="+1234567890"
          disabled={loading}
        />
        <small style={{ color: '#666', marginTop: '5px', display: 'block' }}>
          Include country code (e.g., +1 for US, +44 for UK)
        </small>
      </div>

      <button 
        type="submit" 
        className="btn btn-primary"
        disabled={loading}
        style={{ width: '100%' }}
      >
        {loading ? 'Adding...' : 'Add Customer'}
      </button>
    </form>
  );
}

export default CustomerForm;
