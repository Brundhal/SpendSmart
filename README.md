# SpendSmart – Personal Finance & Expense Management System

SpendSmart is a full-stack personal finance management application developed using the MERN stack. It helps users record income and expenses, monitor their balance, and manage financial transactions through a simple and user-friendly dashboard.

## Features
- Dashboard displaying total balance, income, and expenses.
- Add income and expense transactions.
- Categorize expenses.
- View transaction history.
- Filter transactions by income and expenses.
- Delete transactions.
- Store transaction data in MongoDB Atlas.
- REST API integration between frontend and backend.
- Input validation and error handling.

## Technologies Used

**Frontend:** React.js, JavaScript, HTML, CSS

**Backend:** Node.js, Express.js

**Database:** MongoDB Atlas, Mongoose

**Tools:** Visual Studio Code, Git, GitHub

## Project Structure
```text
SpendSmart/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
├── server/
│   ├── models/
│   │   └── Expense.js
│   ├── routes/
│   │   └── expenses.js
│   ├── server.js
│   └── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the Repository
```bash
git clone https://github.com/Brundhal/SpendSmart.git
cd SpendSmart
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Replace the placeholder with your MongoDB Atlas connection string.

Start the backend:
```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 3. Frontend Setup

Open another terminal:
```bash
cd client
npm install
npm run dev
```

Open the local URL displayed in the terminal, usually `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses` | Retrieve all transactions |
| POST | `/api/expenses` | Add a transaction |
| PUT | `/api/expenses/:id` | Update a transaction |
| DELETE | `/api/expenses/:id` | Delete a transaction |

## Database

MongoDB Atlas is used to store transaction information. Mongoose is used to define the expense schema and interact with the database.

## Future Enhancements
- Edit existing transactions through the dashboard.
- Monthly budgets and spending limits.
- Expense analytics and visual charts.
- User authentication and personalized accounts.

## Author

**Brundha L.**

GitHub: [Brundhal](https://github.com/Brundhal)

