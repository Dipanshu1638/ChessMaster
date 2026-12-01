import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import config from '../server/config/index.js';
import UserModel from '../server/models/User.js';

function getSecret() {
  if (!config.jwtSecret || config.jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be configured and at least 32 characters long.');
  }
  return config.jwtSecret;
}

export const encode = async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required.' });
    }

    const user = await UserModel.findOne({ username: username.trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    const passwordIsValid = await bcrypt.compare(password, user.password);
    if (!passwordIsValid) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    const payload = { username: user.username, userType: user.type };
    req.authToken = jwt.sign(payload, getSecret(), { expiresIn: config.jwtExpiresIn });
    req.username = user.username;
    req.userType = user.type;
    return next();
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to authenticate right now.' });
  }
};

export const decode = (req, res, next) => {
  const authorization = req.headers.authorization || '';
  if (!authorization.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'A Bearer access token is required.' });
  }

  try {
    const token = authorization.slice(7).trim();
    if (!token) throw new Error('Empty token');
    const decoded = jwt.verify(token, getSecret());
    req.username = decoded.username;
    req.userType = decoded.userType;
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired access token.' });
  }
};
