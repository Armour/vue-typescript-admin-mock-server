"use strict";

const assert = require("assert");
const http = require("http");
const app = require("../api/index");

function request(port, method, path, { headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body !== undefined ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port,
        path,
        method,
        headers: {
          ...(payload ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) } : {}),
          ...headers
        }
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => {
          let json = null;
          try {
            json = JSON.parse(data);
          } catch (_) {
            // non-JSON response
          }
          resolve({ status: res.statusCode, headers: res.headers, body: json, raw: data });
        });
      }
    );
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    // 1. Transactions
    const tx = await request(port, "GET", "/mock-api/v1/transactions");
    assert.strictEqual(tx.status, 200);
    assert.strictEqual(tx.body.code, 20000);
    assert.strictEqual(tx.body.data.total, 20);
    assert.strictEqual(tx.body.data.items.length, 20);
    assert.ok(tx.body.data.items[0].orderId);
    assert.ok(typeof tx.body.data.items[0].price === "number");

    // 2. Pageviews
    const pv = await request(port, "GET", "/mock-api/v1/pageviews");
    assert.strictEqual(pv.status, 200);
    assert.strictEqual(pv.body.code, 20000);
    assert.strictEqual(pv.body.data.pageviews.length, 4);

    // 3. Articles list & pagination
    const articles = await request(port, "GET", "/mock-api/v1/articles?page=1&limit=10");
    assert.strictEqual(articles.status, 200);
    assert.strictEqual(articles.body.code, 20000);
    assert.strictEqual(articles.body.data.total, 100);
    assert.strictEqual(articles.body.data.items.length, 10);

    // 4. Auth check: missing X-Access-Token returns 401 with fixed `message` key
    const unauth = await request(port, "POST", "/mock-api/v1/users/info");
    assert.strictEqual(unauth.status, 401);
    assert.strictEqual(unauth.body.code, 50001);
    assert.strictEqual(unauth.body.message, "Invalid Access Token");

    // 5. Login & invalid login
    const loginOk = await request(port, "POST", "/mock-api/v1/users/login", {
      body: { username: "admin", password: "any" }
    });
    assert.strictEqual(loginOk.status, 200);
    assert.strictEqual(loginOk.body.code, 20000);
    assert.strictEqual(loginOk.body.data.accessToken, "admin-token");

    const loginBad = await request(port, "POST", "/mock-api/v1/users/login", {
      body: { username: "nonexistent-user-xyz", password: "any" }
    });
    assert.strictEqual(loginBad.status, 400);
    assert.strictEqual(loginBad.body.code, 50004);
    assert.strictEqual(loginBad.body.message, "Invalid User");

    const authHeaders = { "X-Access-Token": loginOk.body.data.accessToken };

    // 6. User info & users list
    const userInfo = await request(port, "POST", "/mock-api/v1/users/info", { headers: authHeaders });
    assert.strictEqual(userInfo.status, 200);
    assert.strictEqual(userInfo.body.data.user.username, "admin");

    const users = await request(port, "GET", "/mock-api/v1/users", { headers: authHeaders });
    assert.strictEqual(users.status, 200);
    assert.strictEqual(users.body.data.items.length, 100);

    const userByName = await request(port, "GET", "/mock-api/v1/users/admin", { headers: authHeaders });
    assert.strictEqual(userByName.status, 200);
    assert.strictEqual(userByName.body.data.user.username, "admin");

    // 7. Article CRUD
    const articleOne = await request(port, "GET", "/mock-api/v1/articles/0", { headers: authHeaders });
    assert.strictEqual(articleOne.status, 200);
    assert.strictEqual(articleOne.body.data.article.id, 0);

    const created = await request(port, "POST", "/mock-api/v1/articles", {
      headers: authHeaders,
      body: { article: { id: 999, title: "Smoke Test" } }
    });
    assert.strictEqual(created.status, 200);
    assert.strictEqual(created.body.data.article.title, "Smoke Test");

    const updated = await request(port, "PUT", "/mock-api/v1/articles/0", {
      headers: authHeaders,
      body: { article: { id: 0, title: "Updated" } }
    });
    assert.strictEqual(updated.status, 200);
    assert.strictEqual(updated.body.data.article.title, "Updated");

    const deleted = await request(port, "DELETE", "/mock-api/v1/articles/0", { headers: authHeaders });
    assert.strictEqual(deleted.status, 200);
    assert.strictEqual(deleted.body.code, 20000);

    // 8. Roles & Routes
    const roles = await request(port, "GET", "/mock-api/v1/roles");
    assert.strictEqual(roles.status, 200);
    assert.strictEqual(roles.body.data.total, 3);

    const newRole = await request(port, "POST", "/mock-api/v1/roles", {
      headers: authHeaders,
      body: { role: { name: "tester" } }
    });
    assert.strictEqual(newRole.status, 200);
    assert.strictEqual(typeof newRole.body.data.key, "number");

    const routes = await request(port, "GET", "/mock-api/v1/routes");
    assert.strictEqual(routes.status, 200);
    assert.ok(Array.isArray(routes.body.data.routes));

    // 9. Logout & 404 handling
    const logout = await request(port, "POST", "/mock-api/v1/users/logout");
    assert.strictEqual(logout.status, 200);
    assert.strictEqual(logout.body.code, 20000);

    const notFound = await request(port, "GET", "/mock-api/v1/does-not-exist");
    assert.strictEqual(notFound.status, 404);

    console.log("All 16 API smoke tests passed!");
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

run().catch((err) => {
  console.error("Smoke test failed:", err);
  process.exit(1);
});
