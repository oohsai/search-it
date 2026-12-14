import { Redis } from "@upstash/redis/cloudflare";
import { Hono } from "hono";
import { env } from "hono/adapter";
import { cors } from "hono/cors";

const MAX_QUERY_LENGTH = 100;

type EnvConfig = {
  UPSTASH_REDIS_REST_TOKEN: string;
  UPSTASH_REDIS_REST_URL: string;
};

const app = new Hono().basePath("/api");

app.use(
  "/*",
  cors({
    origin: ["https://search-it-3j7j.vercel.app"],
  })
);

app.get("/search", async (c) => {
  try {
    const { UPSTASH_REDIS_REST_TOKEN, UPSTASH_REDIS_REST_URL } =
      env<EnvConfig>(c);

    const query = c.req.query("q")?.toUpperCase();

    if (!query || query.length > MAX_QUERY_LENGTH) {
      return c.json({ results: [], message: "Invalid search query" }, 400);
    }

    const start = performance.now();

    const redis = new Redis({
      token: UPSTASH_REDIS_REST_TOKEN,
      url: UPSTASH_REDIS_REST_URL,
    });

    // All members have score 0, so a lexicographic range returns every match.
    const terms = await redis.zrange<string[]>(
      "terms",
      `[${query}`,
      `[${query}￿`,
      { byLex: true }
    );

    const results = terms
      .filter((term) => term.endsWith("*"))
      .map((term) => term.slice(0, -1));

    return c.json({ results, duration: performance.now() - start });
  } catch (error) {
    console.error(error);
    return c.json({ results: [], message: "Something went wrong" }, 500);
  }
});

export default app;
