# Full-Stack User Management System

This workspace now includes a complete MERN-style user management system:

```text
client/
  React + Vite + Tailwind CSS frontend
server/
  Node.js + Express.js + MySQL REST API
```

## Folder Structure

```text
client/
  src/
    api/                 Axios API integration
    components/          Shared layout, form, auth, and alert components
    context/             Auth context and session state
    pages/               Login, register, dashboard, profile, admin, reset pages
  .env.example
  package.json

server/
  src/
    config/              Environment and MySQL connection
    controllers/         Auth, user, and admin controllers
    middleware/          Auth, role guard, validation, upload, security helpers
    models/              Sequelize User model
    routes/              REST route modules
    utils/               JWT, email, response formatting, async handler
    validators/          express-validator rules
  uploads/profile-images/
  .env.example
  package.json
```

## Backend Features

- JWT authentication with role claims
- bcrypt password hashing through Sequelize model hooks
- Email verification with expiring hashed tokens
- Forgot password and reset password with expiring hashed tokens
- Protected user profile routes
- Admin-only user search, pagination, role update, and deletion
- Profile image upload through Multer
- Helmet, CORS, rate limiting, NoSQL injection protection, HPP protection, and HTML sanitization
- MVC-style controllers, models, routes, middleware, validators, and utilities

## Frontend Features

- React.js with Vite
- Tailwind CSS responsive UI
- Registration, login, forgot password, reset password, verify email
- Protected dashboard and profile page
- Admin-only users page
- Form validation, loading states, error messages, and API integration
- JWT persisted in local storage and attached to API requests

## Setup

Install backend dependencies:

```bash
cd server
npm install
copy .env.example .env
```

Set backend variables in `server/.env`:

```env
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=user_management
DB_USER=root
DB_PASSWORD=
DB_SYNC=true
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
EMAIL_FROM="User Management <no-reply@example.com>"
MAX_FILE_SIZE_MB=2
```

Install frontend dependencies:

```bash
cd ../client
npm install
copy .env.example .env
```

Set frontend variables in `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_ASSET_URL=http://localhost:5000
```

Run locally in two terminals:

```bash
cd server
npm run dev
```

```bash
cd client
npm run dev
```

## Authentication Flow

1. User registers with full name, email, password, and phone number.
2. Backend hashes the password and creates an email verification token.
3. Backend sends the verification link by SMTP. If SMTP is not configured in development, the email preview is logged and the API returns a development verification link.
4. User opens `/verify-email/:token`.
5. Backend verifies the token, marks the email as verified, and returns a JWT.
6. Frontend stores the JWT and uses it for protected routes.
7. Logout removes the frontend token. Passwords remain hashed in MySQL.

## Main API Routes

```text
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
GET    /api/auth/verify-email/:token
POST   /api/auth/forgot-password
POST   /api/auth/reset-password/:token

GET    /api/users/profile
PATCH  /api/users/profile
PATCH  /api/users/profile/photo
DELETE /api/users/profile

GET    /api/admin/users?search=&role=&page=&limit=
GET    /api/admin/users/:id
PATCH  /api/admin/users/:id/role
DELETE /api/admin/users/:id
```

## Deployment

### Frontend on Vercel

Vercel supports Vite projects and Vite client environment variables need the `VITE_` prefix.

1. Import the repository in Vercel.
2. Set the project root to `client`.
3. Use:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Add environment variables:
   - `VITE_API_URL=https://your-backend.example.com/api`
   - `VITE_ASSET_URL=https://your-backend.example.com`
5. Deploy.

References:
- https://vercel.com/docs/frameworks/frontend/vite
- https://vercel.com/docs/environment-variables

### Backend on Render

Render supports Node/Express web services and service environment variables.

1. Create a new Web Service from your Git repository.
2. Set root directory to `server`.
3. Use:
   - Build command: `npm install`
   - Start command: `npm start`
4. Add environment variables from `server/.env.example`.
5. Set `CLIENT_URL` to your deployed Vercel frontend URL.
6. Deploy and copy the Render URL into `client` as `VITE_API_URL`.

References:
- https://render.com/docs/deploy-node-express-app
- https://render.com/docs/environment-variables

### Backend on Railway

Railway supports service variables and GitHub-based deployments.

1. Create a Railway project from your GitHub repository.
2. Set the service root to `server`.
3. Add all variables from `server/.env.example`.
4. Use `npm start` as the start command if Railway does not infer it.
5. Deploy and copy the generated service URL into Vercel as `VITE_API_URL`.

References:
- https://docs.railway.com/variables
- https://docs.railway.com/reference/variables

## Production Notes

- Use a strong `JWT_SECRET`.
- Use managed MySQL credentials and network access rules appropriate for your host.
- Configure SMTP before production so verification and reset emails are delivered.
- Store upload files in cloud object storage for production if the host has an ephemeral filesystem.
- Seed the first admin account manually in MySQL or add a one-time admin seed script.
