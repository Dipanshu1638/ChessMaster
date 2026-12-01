# Replica changes and verification notes

## Changes made

### Backend
- Environment-driven MongoDB, port, JWT expiry and CORS configuration.
- MongoDB connection is awaited before HTTP server starts.
- Removed hard-coded JWT secret and credential/token logging.
- JWT validation requires a Bearer token and returns generic auth errors.
- Replaced native `bcrypt` with `bcryptjs`; removed `uuid` in favor of Node's `crypto.randomUUID`; removed the validation helper dependency.
- User password hashes are excluded from normal queries and API responses.
- Registration validates input, hashes passwords asynchronously and handles duplicate usernames.
- Removed unauthenticated user listing/arbitrary-ID deletion routes; added authenticated `/users/me`.
- Fixed game update query awaiting/return behavior and added a working finish-game handler.
- Removed duplicate JWT middleware application.
- Added participant checks to game retrieval/update and Socket.IO room join.
- Added Socket.IO handshake JWT authentication and basic turn/identity checks.
- Added health endpoint and deployment-ready scripts.

### Frontend
- Centralized API and Socket.IO origins in `js/config.js`.
- Updated login, registration, game creation and multiplayer calls to use the config.
- Improved form submission/error handling and avoided rendering server messages as HTML.
- Fixed black king movement flag, checkmate alert precedence, computer-page CSS string and promotion prompt cancellation.
- Reworked king-threat detection to inspect opponent pieces and fixed the string `.color` bug in self-check simulation.
- Added board-coordinate/origin guards to move validation.
- Fixed minimax evaluation to use a consistent root-side perspective.
- Re-attaches listeners after a new computer game.

## Important remaining limitations

- The chess rules engine is custom and has not been formally validated against a complete chess rules implementation. En passant and robust castling handling are still incomplete.
- The server checks authenticated participation and turn ownership for socket updates but does not independently replay/validate each chess move. A malicious participant could still submit a fabricated board state. Do not describe this as cheat-proof or production-grade competitive chess.
- No live MongoDB Atlas or Render credentials were available, so external deployment could not be performed.
- No full browser-based multiplayer test was run in this environment.
- The dependency lockfile was intentionally removed so `npm install` can generate a fresh lock from the updated manifest. Run `npm install` in `Chess/backend` and then `npm audit`; review the resulting dependency tree before deployment.
