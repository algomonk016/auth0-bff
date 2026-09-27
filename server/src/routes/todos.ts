import type { FastifyInstance } from 'fastify';
import { createPlaceholderHandler, idSchema } from '../json-placeholder.js';

export function registerTodosRoutes(app: FastifyInstance, fetchApi: typeof fetch) {
  const handler = createPlaceholderHandler(fetchApi);

  app.route({
    method: ['GET', 'POST'],
    url: '/api/todos',
    handler,
  });

  app.route({
    method: ['GET', 'PUT', 'PATCH', 'DELETE'],
    url: '/api/todos/:id',
    schema: idSchema,
    handler,
  });
}
