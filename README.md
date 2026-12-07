## CampusConnect: Event Management System

CampusConnect is a **web-based event management system** for colleges, built according to your minor project presentation:

- **Centralized management** of campus events
- **Online registration** for students
- **Role-based access** (Student / Admin)
- **Basic attendance tracking**

### 1. Tech stack

- **Backend**: Node.js, Express, TypeScript, Prisma ORM, SQLite, JWT auth
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS

### 2. Project structure

- `package.json` – root workspace
- `backend/` – API, database, auth, business logic
- `frontend/` – React UI

### 3. Setup instructions

1. Open a terminal in the project root (`d:\CampusConnect`).
2. Install dependencies:

   ```bash
   npm install
   ```

3. Initialize the database schema:

   ```bash
   cd backend
   npx prisma migrate dev --name init
   ```

4. Start backend and frontend together from the root:

   ```bash
   cd d:\CampusConnect
   npm run dev
   ```

   - Backend: `http://localhost:4000`
   - Frontend: `http://localhost:5173`

### 4. Usage flow

- First user to register becomes **ADMIN** automatically.
- Admin can:
  - Create, edit, delete events
  - View registrations per event
  - Mark attendance
- Students can:
  - Register/login
  - Browse upcoming events
  - Register for events and view details

### 5. Environment variables

- Example file: `.env.example` at project root.
- Backend `.env` (already created in `backend/.env`):

  - `DATABASE_URL="file:./dev.db"`
  - `JWT_SECRET="change-me"` – change this in production.

