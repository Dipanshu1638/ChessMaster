import express from 'express';
import game from '../controllers/game.js';

const router = express.Router();

router.post('/create', game.createGame);
router.get('/:gameId', game.getGame);
router.put('/:gameId', game.updateGame);
router.put('/:gameId/finish', game.finishGame);

export default router;
