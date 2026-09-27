import Fastify from 'fastify';
import { registerUsersRoutes } from './routes/users.js';
import { registerTodosRoutes } from './routes/todos.js';
import { registerPostsRoutes } from './routes/posts.js';

export function buildApp(fetchApi: typeof fetch = fetch) {
  const app = Fastify({ logger: true });

  registerUsersRoutes(app, fetchApi);
  registerTodosRoutes(app, fetchApi);
  registerPostsRoutes(app, fetchApi);

  return app;
}
