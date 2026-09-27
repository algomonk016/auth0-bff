import type { FastifyInstance } from 'fastify';
import { createPlaceholderHandler, idSchema } from '../json-placeholder.js';

export function registerUsersRoutes(app: FastifyInstance, fetchApi: typeof fetch) {
  const handler = createPlaceholderHandler(fetchApi);

  app.route({
    method: ['GET', 'POST'],
    url: '/api/users',
    handler,
  });

  app.route({
    method: ['GET', 'PUT', 'PATCH', 'DELETE'],
    url: '/api/users/:id',
    schema: idSchema,
    handler,
  });
}
