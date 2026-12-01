# Deployment checklist

- [ ] Replace `MONGODB_URI` with the Atlas connection string.
- [ ] Replace `JWT_SECRET` with a fresh random secret of 32+ characters.
- [ ] Set `NODE_ENV=production`.
- [ ] Set `FRONTEND_URL` to the exact deployed static-site origin.
- [ ] Update `frontend/js/config.js` with the deployed backend URL.
- [ ] Confirm Atlas network access allows the Render service.
- [ ] Run registration, login, create-game, join-game and multiplayer move smoke tests.
- [ ] Test expired/invalid JWTs and attempts to join another user's game.
- [ ] Verify that `.env` is not tracked by Git.
