# Social App

Social network backend — REST + GraphQL + Socket.io + MongoDB + Firebase.

## Architecture

| Layer | Responsibility |
|-------|----------------|
| **REST** `/api/posts` | Posts CRUD, feed, reactions |
| **GraphQL** `/graphql` | Comments (write) |
| **REST** `/api/posts/:id/comments` | Comments (read) |
| **REST** `/api/*` | Auth, users, friends, groups, chats, notifications, upload |
| **Socket.io** | Realtime chat (sendMessage, typing, online) |
| **Firebase** | Push notifications (optional) |

## Quick Start

```bash
# 1. Install
npm install

# 2. Configure
cp .env.example .env
# Edit .env — especially EMAIL_* and JWT_SECRET

# 3. Start MongoDB (local or docker)
docker compose up mongodb -d

# 4. Run
npm run dev
```

Server: `http://localhost:4000`  
Health: `GET /health`  
Postman: import both files from `postman/`:
- `Social_App.postman_collection.json`
- `Social_App.postman_environment.json` (select environment top-right)

## Auth Flow

1. `POST /api/auth/register` → OTP sent to email (1 hour validity)
2. `POST /api/auth/verify-email` → `{ email, otp }`
3. `POST /api/auth/login` → `{ token, refreshToken }` (blocked if email not verified)
4. `POST /api/auth/refresh` → new tokens
5. `POST /api/auth/logout` → invalidate refresh token

## Environment Variables

See `.env.example` for full list. Required minimum:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/social-app
JWT_SECRET=your-secret
EMAIL_ENABLED=true
EMAIL_USER=...
EMAIL_PASS=...
REQUIRE_EMAIL_VERIFIED=true
OTP_EXPIRY_MINUTES=60
```

## API Endpoints (new)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/friends` | List friends |
| GET | `/api/friends/blocked` | Blocked users |
| GET | `/api/groups` | User groups |
| GET | `/api/posts/:postId` | Single post |
| GET | `/api/posts/:postId/comments` | Comments (read) |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout |

## Socket.io

```js
const socket = io('http://localhost:4000', { auth: { token: ACCESS_TOKEN } });
socket.on('connection:success', (data) => { /* profile, friends, groups */ });
socket.emit('joinChat', { chatId });
socket.emit('sendMessage', { chatId, content: 'Hello' });
```

## Tests

```bash
npm test
```

## Docker (full stack)

```bash
docker compose up -d
```

## Project Structure

```
src/
├── modules/          # Domain (models, repositories, actions)
├── presentation/     # REST, GraphQL, Socket
├── infrastructure/   # Email, Firebase, Upload
├── shared/           # Middleware, cache, validators
└── app/              # Bootstrap, createApp
```
