import express from 'express';
import { encode } from '../../middlewares/jwt.js';

const router = express.Router();

router.post('/login', encode, (req, res) => {
  return res.status(200).json({
    success: true,
    token: req.authToken,
    username: req.username,
  });
});

router.get('/health', (req, res) => res.json({ success: true, status: 'ok' }));

export default router;
