import type { FastifyReply, FastifyRequest } from 'fastify';

export const idSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: { id: { type: 'string', pattern: '^[1-9][0-9]*$' } },
  },
};

export function createPlaceholderHandler(fetchApi: typeof fetch) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const response = await fetchApi(`https://jsonplaceholder.typicode.com${request.url.slice(4)}`, {
        method: request.method,
        headers: { 'Content-Type': 'application/json' },
        body: request.body === undefined ? undefined : JSON.stringify(request.body),
        signal: AbortSignal.timeout(10_000),
      });
      return reply.code(response.status).send(await response.json());
    } catch (error) {
      request.log.error(error, 'JSONPlaceholder request failed');
      return reply.code(502).send({ message: 'Could not reach JSONPlaceholder. Please try again.' });
    }
  };
}
