import GameModel from '../models/Game.js';

function parseState(value) {
  try {
    const game = JSON.parse(value);
    if (!game || typeof game !== 'object' || !game.board || !Array.isArray(game.board.board)) return null;
    return game;
  } catch {
    return null;
  }
}

export default function connection(socket) {
  const username = socket.data.username;

  socket.on('join-game', async ({ gameId } = {}, acknowledge = () => {}) => {
    try {
      if (typeof gameId !== 'string' || !gameId) return acknowledge({ success: false, message: 'Invalid game ID.' });
      const record = await GameModel.getGameById(gameId);
      const game = parseState(record.game);
      if (!game || ![game.whitePlayer, game.blackPlayer].includes(username)) {
        return acknowledge({ success: false, message: 'You are not a participant in this game.' });
      }
      socket.join(gameId);
      acknowledge({ success: true });
    } catch {
      acknowledge({ success: false, message: 'Unable to join this game.' });
    }
  });

  socket.on('play-game', async ({ gameId, updated_game } = {}, acknowledge = () => {}) => {
    try {
      if (typeof gameId !== 'string' || typeof updated_game !== 'string') {
        return acknowledge({ success: false, message: 'Invalid game update.' });
      }
      const record = await GameModel.getGameById(gameId);
      const current = parseState(record.game);
      const next = parseState(updated_game);
      if (!current || !next || ![current.whitePlayer, current.blackPlayer].includes(username)) {
        return acknowledge({ success: false, message: 'You are not a participant in this game.' });
      }
      if (current.finished || current.currentPlayer !== (current.whitePlayer === username ? 'white' : 'black')) {
        return acknowledge({ success: false, message: 'It is not your turn or the game has ended.' });
      }
      next.whitePlayer = current.whitePlayer;
      next.blackPlayer = current.blackPlayer;

      const updated = await GameModel.updateGameById(gameId, updated_game);
      if (!updated) return acknowledge({ success: false, message: 'Game is no longer active.' });
      socket.to(gameId).emit('play-game', { gameId, updated_game });
      acknowledge({ success: true });
    } catch (error) {
      acknowledge({ success: false, message: error.message || 'Unable to save move.' });
    }
  });
}
