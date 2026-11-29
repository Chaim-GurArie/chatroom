# Chatroom

A full-stack, multi-user chat web app built with **Node.js, Express, EJS and MariaDB**.
Users register in two steps, log in, and chat in a shared room that updates live.

**Live demo:** https://gur-arie-chatroom.up.railway.app

> \* This is an academic project (Internet Programming course). Some design choices follow the assignment's requirements. See [Assignment constraints](#assignment-constraints).

## Screenshots

| Login | Chatroom |
|-------|----------|
| ![Login page](docs/login.png) | ![Chatroom with messages](docs/chatroom.png) |
| **Registration, step 1:** personal details | **Registration, step 2:** choose a password |
| ![Registration step 1](docs/register-details.png) | ![Registration step 2](docs/register-password.png) |

## Features

- **Two-step registration** (personal info, then password) with a 30-second timeout between steps
- **Secure authentication:** passwords hashed with bcrypt, server-side sessions stored in the database, session regeneration on login
- **Live chat:** new, edited and deleted messages appear for all users through polling (every 10 seconds), and the page re-renders only when something changed
- **Edit and delete your own messages:** inline editing via the REST API, delete with a confirmation dialog
- **Message search** with highlighted matches and previous/next navigation
- **REST API** for messages (get, create, update, delete, search), protected by session auth
- **Validation on both client and server**, with clear error messages

## Assignment constraints

\* As a course project, the app had to meet these requirements, which explain some design choices:

- **No WebSockets:** live updates use HTTP polling every 10 seconds (`POLLING` constant).
- **Add and delete use regular HTML forms** (full page reload); only editing uses `fetch` and the REST API.
- **Registration data is kept in a cookie for 30 seconds** (`REGISTER_TIMEOUT`) between the two registration steps.
- **Fixed stack:** Express, EJS, vanilla JavaScript and MariaDB, with no front-end frameworks such as React.
- **Messages live on the server only:** the client reloads the full message list when something changes, instead of keeping its own state.
- **Validation rules from the spec:** names use letters a-z only, 3 to 32 characters, and all input is case-insensitive.

## Tech stack

| Layer | Technologies |
|-------|--------------|
| Backend | Node.js, Express, express-session, connect-session-sequelize |
| Database | MariaDB, Sequelize ORM (paranoid soft-delete) |
| Frontend | EJS templates, Bootstrap 5, vanilla JavaScript (ES modules) |
| Security | bcrypt, validator, httpOnly + secure cookies, env-based config |
| Deployment | Railway (app + MariaDB), Docker for local DB |

## Architecture

The server follows an **MVC** structure:

```
chatroom/
├── app.js               # App setup: middleware, sessions, routes
├── bin/www              # Server entry point
├── routes/              # auth.js, chat.js, api.js (URL → controller)
├── controllers/         # authController, chatController, messagesController
├── middleware/auth.js   # requireLogin, redirectIfLoggedIn, requireApiLogin
├── models/              # Sequelize models: User, Message
├── utils/validators.js  # Shared input validation
├── views/               # EJS pages
└── public/javascripts/  # Client ES modules (chatroom/, register/)
```

## Running locally

**Requirements:** Node.js 18+, Docker (or any MariaDB/MySQL server)

1. Start a MariaDB database, for example with Docker:
   ```bash
   docker run -d --name chat-db -p 3306:3306 \
     -e MARIADB_ROOT_PASSWORD=<root-password> \
     -e MARIADB_DATABASE=chatdb \
     -e MARIADB_USER=<db-user> \
     -e MARIADB_PASSWORD=<db-password> \
     mariadb:11
   ```
2. Install dependencies:
   ```bash
   cd chatroom
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in the values:
   ```
   DB_NAME=chatdb
   DB_USER=<db-user>
   DB_PASS=<db-password>
   DB_HOST=localhost
   DB_PORT=3306
   SESSION_SECRET=<long random string>
   ```
4. Start the server:
   ```bash
   npm start
   ```
   Then open http://localhost:3000. Tables are created automatically on first run.

## Author

**Chaim Gur-Arie**: [GitHub](https://github.com/Chaim-GurArie)
