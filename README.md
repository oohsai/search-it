# Search-it

Prefix search over country names. It uses Next.js, Hono and Upstash Redis.

## Setup

You need Node.js 20.9 or later and an Upstash Redis database.

1. Run `npm ci`.
2. Copy `.env.example` to `.env`.
3. Put the Upstash REST URL and token in `.env`.
4. Run `npm run seed` to load the country names.
5. Run `npm run dev`.
6. Open http://localhost:3000.

## API

`GET /api/search?q=<prefix>` returns the matches and the Redis query time in milliseconds.

```json
{ "results": ["INDIA", "INDONESIA"], "duration": 12.3 }
```

The query must have 1 to 100 characters. An invalid query returns status 400. A server failure returns status 500.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Deploy

### Vercel

1. Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in the project settings.
2. Deploy the repository.

### Cloudflare Workers (optional)

1. Run `npx wrangler secret put UPSTASH_REDIS_REST_URL --name search-api`.
2. Run `npx wrangler secret put UPSTASH_REDIS_REST_TOKEN --name search-api`.
3. Run `npm run deploy`.

To make the page use the Worker, set `NEXT_PUBLIC_API_URL` to the Worker URL. Then build the app again.

The Worker accepts browser requests only from the origin in `src/server/app.ts`.
