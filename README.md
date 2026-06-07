# DAB Enterprise Ltd - BWS Application

This project contains a frontend React application and a backend Node.js/Express application.

## Structure
- `backend-project` - Express API and MySQL database integration
- `frontend-project` - Vite + React + Tailwind UI pages for Products, Sales, StockStatus, and Reports

## Database
Use `backend-project/db-schema.sql` to create the database schema for MySQL.

Default login credentials:
- username: `admin`
- password: `Admin@123`

## Setup
1. Create a MySQL database and import `backend-project/db-schema.sql`.
2. Copy `backend-project/.env.example` to `backend-project/.env` and update DB credentials.
3. Run `npm install` in both `backend-project` and `frontend-project`.
4. Start backend with `npm run dev` in `backend-project`.
5. Start frontend with `npm run dev` in `frontend-project`.

## Notes
- The frontend runs on `http://localhost:5173`.
- The backend runs on `http://localhost:5000`.
- A session-based login is implemented with `express-session`.
