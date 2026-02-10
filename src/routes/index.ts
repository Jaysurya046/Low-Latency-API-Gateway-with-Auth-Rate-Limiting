import { FastifyInstance } from 'fastify';
import replyFrom from '@fastify/reply-from';
import { config } from '../config';
import { authenticate } from '../middlewares/auth';

export async function setupRoutes(server: FastifyInstance) {
    // Register proxy plugin
    await server.register(replyFrom, {
        base: '', // Dynamic base
        disableCache: true,
    });

    // Health Check
    server.get('/health', async () => ({ status: 'UP', timestamp: new Date().toISOString() }));

    // Trade Service Proxy
    server.all('/trade/*', {
        preHandler: [authenticate],
        config: {
            rateLimit: {
                max: 5, // X requests/sec (example 5)
                timeWindow: '1 second',
            }
        },
        handler: (request, reply) => {
            const path = request.url.replace('/trade', '');
            return reply.from(config.services.trade + path);
        }
    });

    // Wallet Service Proxy
    server.all('/wallet/*', {
        preHandler: [authenticate],
        config: {
            rateLimit: {
                max: 60, // Y requests/min (example 60)
                timeWindow: '1 minute',
            }
        },
        handler: (request, reply) => {
            const path = request.url.replace('/wallet', '');
            return reply.from(config.services.wallet + path);
        }
    });

    // Analytics Service Proxy
    server.all('/analytics/*', {
        preHandler: [authenticate],
        handler: (request, reply) => {
            const path = request.url.replace('/analytics', '');
            return reply.from(config.services.analytics + path);
        }
    });

    // Public APIs
    server.all('/public/*', {
        config: {
            rateLimit: {
                max: 30, // Z requests/min (example 30)
                timeWindow: '1 minute',
            }
        },
        handler: (request, reply) => {
            // Logic for public APIs (maybe generic proxy or local)
            reply.send({ message: 'Public API Endpoint' });
        }
    });
}
