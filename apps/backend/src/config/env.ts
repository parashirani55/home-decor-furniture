import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  databaseUrl: process.env.DATABASE_URL || 'file:./dev.db',
  jwtSecret: process.env.JWT_SECRET || 'varina-luxury-furniture-secret-key-2026',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'varina-luxury-furniture-refresh-key-2026',
  jwtExpiresIn: '24h',
  jwtRefreshExpiresIn: '7d',
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:8081',
    'http://localhost:19006',
    'exp://localhost:8081',
    '*',
  ],
};
