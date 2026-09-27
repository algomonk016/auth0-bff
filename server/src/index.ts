import { buildApp } from './app.js';

const app = buildApp();
app.listen({ port: Number(process.env.PORT ?? 3001), host: '127.0.0.1' }).catch(error => {
  app.log.error(error);
  process.exit(1);
});
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => { void app.close(); });
}
