const express = require('express');
const router = express.Router();
const pool = require('./db');

// ===== GROUPS =====
// Get all groups
router.get('/groups', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM groups ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching groups:', error);
    res.status(500).json({ error: 'Failed to fetch groups' });
  }
});

// Create a new group
router.post('/groups', async (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Group name is required' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO groups (name) VALUES ($1) RETURNING *',
      [name]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating group:', error);
    res.status(500).json({ error: 'Failed to create group' });
  }
});

// Delete a group
router.delete('/groups/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM groups WHERE id = $1 RETURNING *',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Group not found' });
    }
    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    console.error('Error deleting group:', error);
    res.status(500).json({ error: 'Failed to delete group' });
  }
});

// ===== CUSTOMERS =====
// Get customers for a specific group
router.get('/groups/:groupId/customers', async (req, res) => {
  const { groupId } = req.params;
  try {
    const result = await pool.query(
      'SELECT * FROM customers WHERE group_id = $1 ORDER BY created_at DESC',
      [groupId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

// Add a customer to a group
router.post('/groups/:groupId/customers', async (req, res) => {
  const { groupId } = req.params;
  const { name, phone_number } = req.body;

  if (!name || !phone_number) {
    return res.status(400).json({ error: 'Name and phone number are required' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO customers (group_id, name, phone_number) VALUES ($1, $2, $3) RETURNING *',
      [groupId, name, phone_number]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      res.status(400).json({ error: 'Phone number already exists in this group' });
    } else {
      console.error('Error adding customer:', error);
      res.status(500).json({ error: 'Failed to add customer' });
    }
  }
});

// Delete a customer
router.delete('/customers/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM customers WHERE id = $1 RETURNING *',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    console.error('Error deleting customer:', error);
    res.status(500).json({ error: 'Failed to delete customer' });
  }
});

// ===== MESSAGES =====
// Get messages for a group
router.get('/groups/:groupId/messages', async (req, res) => {
  const { groupId } = req.params;
  try {
    const result = await pool.query(
      'SELECT m.*, c.name, c.phone_number FROM messages m JOIN customers c ON m.customer_id = c.id WHERE c.group_id = $1 ORDER BY m.created_at DESC',
      [groupId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Get all messages
router.get('/messages', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT m.*, c.name, c.phone_number FROM messages m JOIN customers c ON m.customer_id = c.id ORDER BY m.created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Get group statistics
router.get('/groups/:groupId/stats', async (req, res) => {
  const { groupId } = req.params;
  try {
    const customersResult = await pool.query(
      'SELECT COUNT(*) as count FROM customers WHERE group_id = $1',
      [groupId]
    );
    const messagesResult = await pool.query(
      'SELECT COUNT(*) as count FROM messages m JOIN customers c ON m.customer_id = c.id WHERE c.group_id = $1',
      [groupId]
    );
    res.json({
      totalCustomers: customersResult.rows[0].count,
      totalMessages: messagesResult.rows[0].count
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

module.exports = router;
