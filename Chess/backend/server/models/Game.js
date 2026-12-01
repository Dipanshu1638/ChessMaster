import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

export const STATUS_TYPES = { LIVE: 'live', PAUSED: 'paused', FINISHED: 'finished' };

const GameSchema = new mongoose.Schema({
  _id: { type: String, default: () => randomUUID().replaceAll('-', '') },
  initiator: { type: String, required: true, index: true },
  game: { type: String, required: true },
  status: { type: String, enum: Object.values(STATUS_TYPES), default: STATUS_TYPES.LIVE, index: true },
}, { timestamps: true, collection: 'games' });

GameSchema.statics.createGame = async function (initiator, game) {
  const newGame = await this.create({ initiator, game, status: STATUS_TYPES.LIVE });
  return {
    isNew: true,
    message: 'Created a new game',
    gameId: newGame._id,
    game: newGame.game,
  };
};

GameSchema.statics.getGameById = async function (id) {
  const game = await this.findById(id);
  if (!game) {
    const error = new Error('No game with this id was found.');
    error.status = 404;
    throw error;
  }
  return game;
};

GameSchema.statics.updateGameById = async function (id, game) {
  const updated = await this.findOneAndUpdate(
    { _id: id, status: { $ne: STATUS_TYPES.FINISHED } },
    { $set: { game } },
    { new: true, runValidators: true }
  );
  return updated;
};

export default mongoose.model('Game', GameSchema);
