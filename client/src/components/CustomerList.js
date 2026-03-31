import React from 'react';

function CustomerList({ customers, selectedCustomers, onSelectCustomer, onDeleteCustomer }) {
  return (
    <div className="customer-list">
      {customers.map(customer => (
        <div key={customer.id} className="customer-item">
          <input
            type="checkbox"
            className="customer-checkbox"
            checked={selectedCustomers.includes(customer.id)}
            onChange={() => onSelectCustomer(customer.id)}
          />
          <div className="customer-info">
            <div className="customer-name">{customer.name}</div>
            <div className="customer-phone">{customer.phone_number}</div>
          </div>
          <div className="customer-actions">
            <button
              className="btn btn-danger"
              onClick={() => onDeleteCustomer(customer.id)}
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default CustomerList;
