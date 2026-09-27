# JSONPlaceholder BFF

A small Fastify + TypeScript backend and React + TypeScript frontend. Requires Node.js 20 or newer.

## Run locally

Install dependencies:

```sh
npm --prefix server install
npm --prefix client install
```

Start the backend and frontend in separate terminals:

```sh
npm --prefix server run dev
```

```sh
npm --prefix client start
```

Open http://localhost:3000. The React development server proxies `/api` to Fastify at `127.0.0.1:3001`, so no CORS setup is needed. The backend accepts a `PORT` environment variable; update the client proxy if you change it.

Navigate to `/users`, `/todos`, or `/posts` using the frontend navigation (built with [React Router](https://reactrouter.com/docs/en/v6/start/overview)). `/` redirects to `/users`. Each resource has its own page file in `client/src/pages`, with shared API controls in `client/src/components/ResourcePage.tsx`.

Choose an action on the resource page, optionally edit the ID, query parameters or JSON body, then send the request. Every backend route has a matching frontend action.

## Routes

Each resource (`users`, `todos`, `posts`) supports:

| Method | Backend route | Frontend action |
| --- | --- | --- |
| GET | `/api/:resource` | List |
| GET | `/api/:resource/:id` | Get by ID |
| POST | `/api/:resource` | Create |
| PUT | `/api/:resource/:id` | Replace |
| PATCH | `/api/:resource/:id` | Update |
| DELETE | `/api/:resource/:id` | Delete |

List requests forward query parameters, such as `/api/todos?userId=1&completed=false`. Responses preserve upstream status codes and JSON. Invalid IDs return 400; upstream connection failures and timeouts return 502. Requests time out after 10 seconds.

JSONPlaceholder simulates writes; they do not persist. See its [guide](https://jsonplaceholder.typicode.com/guide/). The server follows the [Fastify TypeScript setup](https://fastify.dev/docs/latest/Reference/TypeScript/).

## Build and test

```sh
npm --prefix server test
npm --prefix client test -- --watchAll=false
npm --prefix server run build
npm --prefix client run build
```

Run the compiled backend with `npm --prefix server start`. The frontend build is in `client/build`; deployment requires a static server with `/api` forwarded to Fastify (the development proxy only applies to `npm start`). Configure the static server to serve `index.html` for frontend routes so direct links and refreshes work.
