# CampusHub

Marketplace, community forum and real-time chat for off-campus students.
**Stack:** MongoDB · Express 5 · React 19 (Vite) · Node.js — plus Socket.IO, Tailwind CSS v4, JWT.

## Run locally

Requires Node 18+ and a MongoDB instance (local or Atlas).

```bash
npm run install:all

cp backend/.env.example backend/.env      # then edit MONGO_URI and JWT_SECRET
cp frontend/.env.example frontend/.env    # leave VITE_API_URL empty in dev

npm run dev:backend     # API on http://localhost:5000
npm run dev:frontend    # app on http://localhost:5173 (proxies /api and /socket.io)
```

Generate a JWT secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

## Structure

```
backend/
  app.js            Express app (helmet, CORS, rate limits, routes, error handler)
  server.js         HTTP server + MongoDB + Socket.IO bootstrap
  socket.js         Socket.IO auth (JWT) and per-user rooms
  models/           User, Product, Image, Post (with comments), Message
  controllers/      auth, users, products, images, posts, messages
  routes/ middleware/ utils/ config/
frontend/src/
  context/AuthContext.jsx   session, login/register/logout, socket reconnect
  pages/            Marketplace, ProductDetail, Community, Chat, ChatThread, UserPage, Login, Register
  components/       Navbar, ProtectedRoute, ProductForm, ProductCard, ...
  utils/api.js      axios instance (token interceptor, VITE_API_URL aware)
```

## Deploy

**Backend (Render / Railway)** — root `backend`, build `npm install`, start `npm start`.
Env vars: `MONGO_URI` (MongoDB Atlas), `JWT_SECRET`, `CLIENT_URL` (your frontend URL, comma-separate several),
optionally `ALLOWED_EMAIL_DOMAIN` to restrict sign-ups to your college email domain.

**Frontend (Vercel / Netlify)** — root `frontend`, build `npm run build`, output `dist`.
Env var: `VITE_API_URL=https://<your-backend-host>` (no trailing slash). SPA rewrites are included
(`vercel.json`, `public/_redirects`).

## What changed from the original

Bugs fixed
- Identity is taken from the JWT, never from the client (posts, listings and chat no longer let users type any name/email, or spoof `fromId`/`toId` over the socket).
- Product images are stored in MongoDB instead of a local `uploads/` folder, so they survive redeploys. Uploads are validated by magic bytes, 2 MB max.
- Seller email is no longer public; contact happens through chat.
- Socket now authenticates with the *current* token and reconnects on login/logout (before it always connected with `null`).
- Chat is scoped to a product and its two participants, persisted by REST, then pushed to both users by the server — no duplicate/optimistic-sync bugs.
- Consistent product shape (`isSold`, `image`) across Marketplace, detail and profile pages; fixed the `p._1` typo and the garbled date.
- Env handling uses `import.meta.env.VITE_*` (the old `process.env.REACT_APP_*` never worked in Vite); no hardcoded `localhost` URLs.
- Duplicate `/` route removed; real 404 page; routes added for the profile page; protected routes redirect to login and back.
- Search/filter/pagination run on the server with request cancellation (no stale results).
- Express 5 `req.body` edge cases, NoSQL operator injection, regex injection in search, and rate limiting on auth are handled.

Features completed (as promised in the report)
- Community comments with live updates, post deletion, and real authors.
- Live marketplace updates, unread-message badge, typing indicator, editable profile, mark sold / relist / delete.
