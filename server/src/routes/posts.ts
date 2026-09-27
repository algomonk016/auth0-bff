import type { FastifyInstance } from 'fastify';
import { createPlaceholderHandler, idSchema } from '../json-placeholder.js';

export function registerPostsRoutes(app: FastifyInstance, fetchApi: typeof fetch) {
  const handler = createPlaceholderHandler(fetchApi);

  app.route({
    method: ['GET', 'POST'],
    url: '/api/posts',
    handler,
  });

  app.route({
    method: ['GET', 'PUT', 'PATCH', 'DELETE'],
    url: '/api/posts/:id',
    schema: idSchema,
    handler,
  });
}
