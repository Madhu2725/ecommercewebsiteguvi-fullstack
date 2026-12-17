# Ecommerce website

## Live storefront

[Open the deployed shop](https://ecommerce-guvi-madhu.netlify.app/)

## Requirements

- Node.js and npm
- MongoDB running locally

## Configure the backend

Copy `backend/.env.example` to `backend/.env` and set a private `JWT_SECRET`.
The default MongoDB connection string uses a local database named `ecommerce`.

## Run

In one terminal:

```powershell
cd backend
npm install
node seed.js
npm run dev
```

In a second terminal:

```powershell
cd frontend
npm install
npm start
```

The backend runs at `http://localhost:5000` and the frontend at
`http://localhost:3000`.

## Admin access

Register a regular account, then promote it in MongoDB using `mongosh` (replace
the email with that account's email):

```javascript
use ecommerce
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

Sign out and back in so the account receives an admin token. The Admin link then
provides product creation/editing/deletion and order status management. The API
also checks the admin role on all management endpoints.

## Features

- JWT registration/login and protected routes
- Per-user carts stored in MongoDB; placing an order clears the cart
- Product search and category filtering
- Admin product and order management
- Axios automatically attaches the saved Bearer token to API requests
