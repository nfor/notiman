const twilio = require('twilio');
const pool = require('./db');
require('dotenv').config();

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Validate and normalize phone number to E.164 format
const validatePhoneNumber = (phone_number) => {
  if (!phone_number) {
    throw new Error('Phone number is required');
  }
  
  // Remove any whitespace and special characters except + and digits
  let normalized = phone_number.replace(/\D/g, '');
  
  // If number doesn't start with +, add it
  if (!phone_number.includes('+')) {
    // Assume +237 (Cameroon) if no country code provided
    if (normalized.length === 9) {
      normalized = '+237' + normalized;
    } else if (normalized.length === 10 && normalized.startsWith('0')) {
      normalized = '+237' + normalized.substring(1);
    } else {
      normalized = '+' + normalized;
    }
  } else {
    normalized = '+' + normalized;
  }
  
  // Validate E.164 format: + followed by 1-15 digits
  if (!/^\+\d{1,15}$/.test(normalized)) {
    throw new Error(`Invalid phone number format: "${phone_number}". Use E.164 format like +237123456789`);
  }
  
  return normalized;
};

const sendSMS = async (phone_number, message) => {
  try {
    const validatedPhone = validatePhoneNumber(phone_number);
    console.log(`[SMS] Sending to ${validatedPhone} via Twilio`);
    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_SMS_NUMBER,
      to: validatedPhone,
    });
    console.log(`[SMS] Success! SID: ${result.sid}`);
    return result;
  } catch (error) {
    console.error('Error sending SMS:', error.message);
    console.error('Full error:', error);
    throw error;
  }
};

const sendWhatsApp = async (phone_number, message) => {
  try {
    if (!process.env.TWILIO_WHATSAPP_NUMBER) {
      throw new Error('WhatsApp number not configured');
    }
    const validatedPhone = validatePhoneNumber(phone_number);
    console.log(`[WhatsApp] Sending to whatsapp:${validatedPhone} via Twilio`);
    const result = await client.messages.create({
      body: message,
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to: `whatsapp:${validatedPhone}`,
    });
    console.log(`[WhatsApp] Success! SID: ${result.sid}`);
    return result;
  } catch (error) {
    console.error('Error sending WhatsApp message:', error.message);
    console.error('Full error:', error);
    throw error;
  }
};

const saveBulkMessages = async (customerIds, messageTemplate, messageType) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    for (const customerId of customerIds) {
      // Get customer data
      const customerResult = await client.query(
        'SELECT id, name, phone_number FROM customers WHERE id = $1',
        [customerId]
      );

      if (customerResult.rows.length === 0) {
        continue;
      }

      const customer = customerResult.rows[0];
      // Replace placeholder with customer name
      const personalizedMessage = messageTemplate.replace(/\{name\}/g, customer.name);

      try {
        let twilioResult;
        if (messageType === 'sms') {
          twilioResult = await sendSMS(customer.phone_number, personalizedMessage);
        } else if (messageType === 'whatsapp') {
          twilioResult = await sendWhatsApp(customer.phone_number, personalizedMessage);
        }

        // Save message record
        await client.query(
          'INSERT INTO messages (customer_id, message, message_type, status, twilio_sid) VALUES ($1, $2, $3, $4, $5)',
          [customerId, personalizedMessage, messageType, 'sent', twilioResult.sid]
        );
      } catch (error) {
        console.error(`Error sending ${messageType} to customer ${customerId}:`, error);
        // Save failed message record
        await client.query(
          'INSERT INTO messages (customer_id, message, message_type, status) VALUES ($1, $2, $3, $4)',
          [customerId, messageTemplate, messageType, 'failed']
        );
      }
    }

    await client.query('COMMIT');
    return { success: true, message: 'Messages sent successfully' };
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error in bulk message transaction:', error);
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  sendSMS,
  sendWhatsApp,
  saveBulkMessages,
};
