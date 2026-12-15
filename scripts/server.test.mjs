import test from "node:test";
import assert from "node:assert/strict";
import { makeServer } from "../server.mjs";
const origin = "http://localhost";
const config = {
  SITE_ORIGIN: origin,
  RESEND_API_KEY: "mock",
  CONTACT_TO: "inbox@example.org",
  CONTACT_FROM: "web@example.org",
};
const valid = { name: "Tester", email: "visitor@example.org", subject: "Hello", message: "Test" };
async function setup(t, env = config, send = async () => Response.json({ id: "test" })) {
  const server = makeServer(env, send);
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  t.after(() => server.close());
  const url = `http://127.0.0.1:${server.address().port}`;
  return {
    url,
    post: (body = valid, source = origin) =>
      fetch(`${url}/api/contact`, {
        method: "POST",
        headers: { origin: source, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }).then((r) => r.status),
  };
}
test("health and private paths", async (t) => {
  const { url } = await setup(t);
  assert.equal((await fetch(`${url}/health`)).status, 200);
  assert.equal((await fetch(`${url}/.env`)).status, 404);
});
test("origin, field limits and spam trap", async (t) => {
  const { post } = await setup(t);
  assert.equal(await post(valid, "https://invalid.example"), 403);
  for (const invalid of [{ subject: "a\nb" }, { website: "spam" }, { message: " " }, { email: "bad" }])
    assert.equal(await post({ ...valid, ...invalid }), 400);
  assert.equal(await post({ ...valid, message: "x".repeat(17000) }), 413);
});
test("rate limit and provider acknowledgement", async (t) => {
  const { post } = await setup(t);
  for (let i = 0; i < 5; i++) assert.equal(await post(), 202);
  assert.equal(await post(), 429);
});
test("no configuration", async (t) => assert.equal(await (await setup(t, {})).post(), 503));
test("provider failure", async (t) =>
  assert.equal(await (await setup(t, config, async () => Response.error())).post(), 502));
