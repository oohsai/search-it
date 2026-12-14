import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import app from "../src/server/app";

process.env.UPSTASH_REDIS_REST_URL = "https://redis.example.com";
process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

function stubRedis(reply: object, status = 200) {
  const commands: unknown[] = [];
  globalThis.fetch = async (_url, init) => {
    commands.push(JSON.parse(String(init?.body)));
    return new Response(JSON.stringify(reply), { status });
  };
  return commands;
}

const encode = (value: string) => Buffer.from(value).toString("base64");

test("returns only complete terms for the prefix", async () => {
  const commands = stubRedis({
    result: ["IN", "IND", "INDIA", "INDIA*"].map(encode),
  });

  const res = await app.request("/api/search?q=in");
  const body = (await res.json()) as { results: string[] };

  assert.equal(res.status, 200);
  assert.deepEqual(body.results, ["INDIA"]);
  assert.deepEqual(commands, [["zrange", "terms", "[IN", "[IN￿", "bylex"]]);
});

for (const [name, path] of [
  ["missing", "/api/search"],
  ["too long", `/api/search?q=${"a".repeat(101)}`],
]) {
  test(`rejects a ${name} query`, async () => {
    const res = await app.request(path);

    assert.equal(res.status, 400);
  });
}

test("returns 500 when Redis fails", async (t) => {
  t.mock.method(console, "error", () => {});
  stubRedis({ error: "boom" }, 400);

  const res = await app.request("/api/search?q=in");

  assert.equal(res.status, 500);
});

test("allows the production origin", async () => {
  const origin = "https://search-it-3j7j.vercel.app";

  const res = await app.request("/api/search", { headers: { origin } });

  assert.equal(res.headers.get("access-control-allow-origin"), origin);
});
