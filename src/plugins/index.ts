import { FastifyInstance } from 'fastify';
import jwt from '@fastify/jwt';
import redis from '@fastify/redis';
import rateLimit from '@fastify/rate-limit';
import { config } from '../config';

export async function registerPlugins(server: FastifyInstance) {
    // JWT Support
    await server.register(jwt, {
        secret: config.jwtSecret,
    });

    // Redis Support
    await server.register(redis, {
        host: config.redis.host,
        port: config.redis.port,
        closeClient: true,
    });

    // Global Rate Limiting (Default)
    await server.register(rateLimit, {
        global: true,
        max: 100,
        timeWindow: '1 minute',
        redis: server.redis,
        keyGenerator: (request) => {
            return request.ip; // Default to IP based
        },
    });
}
