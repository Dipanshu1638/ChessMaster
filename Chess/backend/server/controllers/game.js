import GameModel, { STATUS_TYPES } from '../models/Game.js';

function parseGame(serialized) {
  try {
    const game = JSON.parse(serialized);
    if (!game || typeof game !== 'object' || !game.board || !Array.isArray(game.board.board)) {
      throw new Error('Invalid game state');
    }
    return game;
  } catch {
    const error = new Error('Game state is malformed.');
    error.status = 400;
    throw error;
  }
}

function isParticipant(game, username) {
  return game.whitePlayer === username || game.blackPlayer === username;
}

export default {
  createGame: async (req, res) => {
    try {
      if (req.userType !== 'player') {
        return res.status(403).json({ success: false, message: 'Only player accounts can create games.' });
      }
      if (typeof req.body?.game !== 'string') {
        return res.status(400).json({ success: false, message: 'A serialized game state is required.' });
      }
      const game = parseGame(req.body.game);
      game.whitePlayer = req.username;
      game.blackPlayer = null;
      const obj = await GameModel.createGame(req.username, JSON.stringify(game));
      return res.status(201).json({ success: true, obj });
    } catch (error) {
      return res.status(error.status || 500).json({ success: false, message: error.message || 'Unable to create game.' });
    }
  },

  getGame: async (req, res) => {
    try {
      const record = await GameModel.getGameById(req.params.gameId);
      const game = parseGame(record.game);

      if (game.blackPlayer == null && game.whitePlayer !== req.username) {
        game.blackPlayer = req.username;
        record.game = JSON.stringify(game);
        await record.save();
      } else if (!isParticipant(game, req.username)) {
        return res.status(403).json({ success: false, message: 'You are not a participant in this game.' });
      }

      return res.json({ success: true, game: JSON.stringify(game) });
    } catch (error) {
      return res.status(error.status || 500).json({ success: false, message: error.message || 'Unable to retrieve game.' });
    }
  },

  updateGame: async (req, res) => {
    try {
      const record = await GameModel.getGameById(req.params.gameId);
      const current = parseGame(record.game);
      if (!isParticipant(current, req.username)) {
        return res.status(403).json({ success: false, message: 'You are not a participant in this game.' });
      }
      if (typeof req.body?.game !== 'string') {
        return res.status(400).json({ success: false, message: 'A serialized game state is required.' });
      }
      const next = parseGame(req.body.game);
      const updated = await GameModel.updateGameById(req.params.gameId, JSON.stringify(next));
      if (!updated) return res.status(409).json({ success: false, message: 'Game is already finished or unavailable.' });
      return res.json({ success: true, game: updated.game });
    } catch (error) {
      return res.status(error.status || 500).json({ success: false, message: error.message || 'Unable to update game.' });
    }
  },

  finishGame: async (req, res) => {
    try {
      const record = await GameModel.getGameById(req.params.gameId);
      const game = parseGame(record.game);
      if (!isParticipant(game, req.username)) {
        return res.status(403).json({ success: false, message: 'You are not a participant in this game.' });
      }
      game.finished = true;
      if (req.body?.winner && [game.whitePlayer, game.blackPlayer].includes(req.body.winner)) {
        game.winner = req.body.winner;
      }
      const updated = await GameModel.findOneAndUpdate(
        { _id: req.params.gameId, status: { $ne: STATUS_TYPES.FINISHED } },
        { $set: { game: JSON.stringify(game), status: STATUS_TYPES.FINISHED } },
        { new: true }
      );
      if (!updated) return res.status(409).json({ success: false, message: 'Game is already finished.' });
      return res.json({ success: true, game: updated.game });
    } catch (error) {
      return res.status(error.status || 500).json({ success: false, message: error.message || 'Unable to finish game.' });
    }
  },
};
