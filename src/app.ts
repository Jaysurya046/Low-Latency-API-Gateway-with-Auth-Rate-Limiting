import Fastify from 'fastify';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';
import compress from '@fastify/compress';
import metrics from 'fastify-metrics';
import { config } from './config';
import { registerPlugins } from './plugins';
import { setupRoutes } from './routes';
import { setupLogging } from './utils/logger';

const server = Fastify({
    logger: {
        level: config.logLevel,
        transport: process.env.NODE_ENV === 'development'
            ? { target: 'pino-pretty' }
            : undefined,
    },
    disableRequestLogging: true, // We'll use a custom logger for better structure
});

async function bootstrap() {
    try {
        // Basic Security & Optimization
        await server.register(helmet);
        await server.register(cors);
        await server.register(compress);

        // Logging Hook
        setupLogging(server);

        // Metrics
        await server.register(metrics, { endpoint: '/metrics' });

        // Custom Plugins (JWT, Redis, Rate Limit)
        await registerPlugins(server);

        // Routes & Proxy Logic
        await setupRoutes(server);

        // Global Error Handler
        server.setErrorHandler((error, request, reply) => {
            server.log.error(error);
            const statusCode = error.statusCode || 500;
            reply.status(statusCode).send({
                error: error.name,
                message: error.message,
                statusCode,
            });
        });

        await server.listen({ port: config.port, host: config.host });
        server.log.info(`Gateway running at http://${config.host}:${config.port}`);
    } catch (err) {
        server.log.error(err);
        process.exit(1);
    }
}

bootstrap();
