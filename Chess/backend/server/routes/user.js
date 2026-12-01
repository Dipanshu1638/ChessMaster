import express from 'express';
import user from '../controllers/user.js';
import { decode } from '../../middlewares/jwt.js';

const router = express.Router();

// Registration is public. User listing and arbitrary user-ID access are intentionally not exposed.
router.post('/', user.onCreateUser);
router.get('/me', decode, user.onGetMe);
router.delete('/me', decode, user.onDeleteMe);

export default router;
