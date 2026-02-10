import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

export function setupLogging(server: FastifyInstance) {
    server.addHook('onRequest', async (request: FastifyRequest) => {
        request.log.info({
            requestId: request.id,
            method: request.method,
            url: request.url,
            ip: request.ip,
            userAgent: request.headers['user-agent'],
        }, 'Incoming request');
    });

    server.addHook('onResponse', async (request: FastifyRequest, reply: FastifyReply) => {
        const latency = reply.elapsedTime;
        const userId = (request.user as any)?.id || 'anonymous';

        request.log.info({
            requestId: request.id,
            userId,
            endpoint: request.url,
            statusCode: reply.statusCode,
            latency: `${latency.toFixed(2)}ms`,
        }, 'Response sent');

        // Alerting for slow requests (> 500ms)
        if (latency > 500) {
            server.log.warn({
                requestId: request.id,
                latency: `${latency.toFixed(2)}ms`,
                url: request.url
            }, 'Slow Request Detected');
        }
    });
}
