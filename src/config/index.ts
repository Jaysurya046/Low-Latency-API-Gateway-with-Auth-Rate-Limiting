import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const config = {
    port: parseInt(process.env.PORT || '3000', 10),
    host: process.env.HOST || '0.0.0.0',
    jwtSecret: process.env.JWT_SECRET || 'super-secret-key-change-it',
    redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
    },
    services: {
        trade: process.env.TRADE_SERVICE_URL || 'http://trade-service:4000',
        wallet: process.env.WALLET_SERVICE_URL || 'http://wallet-service:4001',
        analytics: process.env.ANALYTICS_SERVICE_URL || 'http://analytics-service:4002',
    },
    apiKey: process.env.INTERNAL_API_KEY || 'internal-secret-key',
    logLevel: process.env.LOG_LEVEL || 'info',
};
