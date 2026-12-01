import 'dotenv/config';

const frontendUrls = (process.env.FRONTEND_URL || 'http://127.0.0.1:5500,http://localhost:5500')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);

const config = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  frontendUrls,
  nodeEnv: process.env.NODE_ENV || 'development',
};

export default config;
