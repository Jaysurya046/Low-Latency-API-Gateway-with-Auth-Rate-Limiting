import { FastifyReply, FastifyRequest } from 'fastify';
import { config } from '../config';

export const authenticate = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
        // 1. Check for Internal API Key (Service-to-Service)
        const apiKey = request.headers['x-api-key'];
        if (apiKey === config.apiKey) {
            request.user = { role: 'SERVICE', id: 'internal' };
            return;
        }

        // 2. JWT Authentication (User/Admin)
        await request.jwtVerify();
    } catch (err) {
        reply.status(401).send({ error: 'Unauthorized', message: 'Invalid token or API key' });
    }
};

export const authorize = (roles: string[]) => {
    return async (request: FastifyRequest, reply: FastifyReply) => {
        const user = request.user as any;
        if (!user || !roles.includes(user.role)) {
            reply.status(403).send({ error: 'Forbidden', message: 'Insufficient permissions' });
        }
    };
};

interface UserPayload {
    id: string;
    role: 'USER' | 'ADMIN' | 'SERVICE';
}

declare module '@fastify/jwt' {
    interface FastifyJWT {
        payload: UserPayload;
        user: UserPayload;
    }
}
