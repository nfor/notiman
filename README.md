# Notiman - SMS & WhatsApp Messaging App

A full-stack web application for sending personalized SMS and WhatsApp messages to multiple customers using Twilio. and talk afrika

## Features

✅ **Customer Management**
- Register customers with name and phone number
- Store customers in PostgreSQL database
- View, select, and delete customers

✅ **Bulk Messaging**
- Send personalized messages to multiple customers at once
- Personalization: Use `{name}` placeholder to automatically insert customer names
- Send via SMS, WhatsApp, or both simultaneously

✅ **Message History**
- Track all sent messages
- View message status (sent, pending, failed)
- See customer details for each message

✅ **Built with**
- **Backend**: Node.js + Express
- **Frontend**: React
- **Database**: PostgreSQL
- **SMS/WhatsApp**: Twilio

## Prerequisites

Before you start, make sure you have:

1. **Node.js** (v14 or higher) - Download from https://nodejs.org/
2. **PostgreSQL** (v12 or higher) - Download from https://www.postgresql.org/
3. **Twilio Account** - Already have this ✓

## Installation & Setup

### Step 1: Database Setup

1. Open **pgAdmin** or your PostgreSQL client
2. Create a new database called `notiman_db`:
   ```sql
   CREATE DATABASE notiman_db;
   ```

3. Update the `.env` file in the root directory with your PostgreSQL credentials:
   ```
   DATABASE_URL=postgresql://your_username:your_password@localhost:5432/notiman_db
   ```

### Step 2: Install Dependencies

In the project root directory, run:

```bash
npm run install-all
```

This will install both backend and frontend dependencies.

### Step 3: Configure Twilio

Your Twilio credentials should be in the `.env` file. Copy from `.env.example`:

```
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_SMS_NUMBER=+1234567890
TWILIO_WHATSAPP_NUMBER=+1234567890
```

To enable WhatsApp (optional):
- Go to your Twilio Console
- Enable WhatsApp integration
- Add your WhatsApp number to the `.env` file

### Step 4: Start the Application

#### Option A: Run Both Backend & Frontend Separately

**Terminal 1 - Start the backend server:**
```bash
npm run dev
```
The server will run on http://localhost:5000

**Terminal 2 - Start the React frontend:**
```bash
npm run client
```
The app will open on http://localhost:3000

#### Option B: Using a Task (if configured)
VS Code may show a build task. Press `Ctrl+Shift+B` to run it.

## How to Use

### 1. Add Customers
- Go to the **"Customers"** tab
- Fill in the customer's name and phone number
- Click "Add Customer"
- Repeat for all customers you want to message

### 2. Send Messages
- Go to the **"Send Messages"** tab
- Select the customers from the Customers tab (back to tab and check boxes)
- Write your message. Use `{name}` to personalize with customer names
  - Example: "Hi {name}, thanks for your business!"
- Choose message type: SMS, WhatsApp, or Both
- Click "Send Message"
- Confirm the action

### 3. Check Messages
- Go to the **"Message History"** tab
- View all sent messages with their status
- See which customers received what and when

## Project Structure

```
notiman/
├── server.js                 # Main Express server
├── db.js                     # Database connection
├── initDb.js                 # Database initialization
├── routes.js                 # API routes
├── twilioService.js          # Twilio integration
├── package.json              # Backend dependencies
├── .env                      # Configuration (Twilio, DB credentials)
├── client/                   # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js            # Main app component
│   │   ├── App.css           # Styles
│   │   ├── index.js
│   │   └── components/
│   │       ├── CustomerForm.js      # Add customer form
│   │       ├── CustomerList.js      # Display customers
│   │       ├── MessageComposer.js   # Compose & send messages
│   │       └── MessageHistory.js    # Message history
│   └── package.json          # Frontend dependencies
└── README.md
```

## API Endpoints

### Customers
- `GET /api/customers` - Get all customers
- `POST /api/customers` - Add new customer
  ```json
  { "name": "John Doe", "phone_number": "+1234567890" }
  ```
- `DELETE /api/customers/:id` - Delete customer

### Messages
- `GET /api/messages` - Get all sent messages
- `POST /api/send-messages` - Send messages to multiple customers
  ```json
  {
    "customerIds": [1, 2, 3],
    "messageTemplate": "Hello {name}, thanks for your business!",
    "messageType": "sms"
  }
  ```

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running
- Check username/password in `.env`
- Verify database `notiman_db` exists

### Twilio Error
- Verify Account SID and Auth Token are correct
- Check SMS phone number format (should include country code)
- Ensure your Twilio account has credits

### Port Already in Use
- Backend uses port 5000, Frontend uses port 3000
- If ports are already in use, you can change them in respective config files

### Module Not Found
- Run `npm run install-all` again
- Delete `node_modules` and `package-lock.json`, then reinstall

## Notes

- Phone numbers should include country code (e.g., +1 for USA, +44 for UK)
- Messages are personalized by replacing `{name}` with customer names
- Message history is maintained in the database
- All messages are sent via Twilio

## Support

For issues with Twilio, visit: https://www.twilio.com/support

For more information about the app, check the code comments.

---

**Happy Messaging! 📱💬**
