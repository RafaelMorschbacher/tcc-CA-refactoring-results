import request from "supertest";
import { Server } from "http";
import app from "../src/frameworks/http/app";
import { clearDatabase, disconnectDb } from "./helpers/db";

let server: Server;

const ALICE = { username: "alice", email: "alice@test.com", password: "pass123" };
const BOB = { username: "bob", email: "bob@test.com", password: "pass456" };

beforeAll((done) => {
  server = app.listen(0, done);
});

afterAll(async () => {
  await disconnectDb();
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

beforeEach(async () => {
  await clearDatabase();
});

async function registerAndGetToken(user: typeof ALICE) {
  const res = await request(server).post("/api/users").send({ user });
  return res.body.user.token as string;
}

async function createArticle(token: string, overrides: Record<string, unknown> = {}) {
  const article = {
    title: "Test Article",
    description: "A test description",
    body: "Article body content",
    tagList: ["testing"],
    ...overrides,
  };
  const res = await request(server)
    .post("/api/articles")
    .set("Authorization", `Token ${token}`)
    .send({ article });
  return res.body.article;
}

function assertArticleShape(article: Record<string, unknown>) {
  expect(article.slug).toBeDefined();
  expect(article.title).toBeDefined();
  expect(article.description).toBeDefined();
  expect(article.body).toBeDefined();
  expect(Array.isArray(article.tagList)).toBe(true);
  expect(article.createdAt).toBeDefined();
  expect(article.updatedAt).toBeDefined();
  expect(typeof article.favorited).toBe("boolean");
  expect(typeof article.favoritesCount).toBe("number");
  expect(article.author).toBeDefined();
}

describe("GET /api/articles", () => {
  it("returns 200 with articles array and count", async () => {
    const token = await registerAndGetToken(ALICE);
    await createArticle(token);

    const res = await request(server).get("/api/articles");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.articles)).toBe(true);
    expect(typeof res.body.articlesCount).toBe("number");
    expect(res.body.articles.length).toBeGreaterThan(0);
    assertArticleShape(res.body.articles[0]);
  });

  it("returns 200 with empty array when no articles exist", async () => {
    const res = await request(server).get("/api/articles");

    expect(res.status).toBe(200);
    expect(res.body.articles).toHaveLength(0);
    expect(res.body.articlesCount).toBe(0);
  });

  it("filters articles by tag", async () => {
    const token = await registerAndGetToken(ALICE);
    await createArticle(token, { title: "Tagged Article", tagList: ["mytag"] });
    await createArticle(token, { title: "Other Article", tagList: ["other"] });

    const res = await request(server).get("/api/articles?tag=mytag");

    expect(res.status).toBe(200);
    expect(res.body.articles).toHaveLength(1);
    expect(res.body.articles[0].title).toBe("Tagged Article");
  });

  it("filters articles by author", async () => {
    const aliceToken = await registerAndGetToken(ALICE);
    await registerAndGetToken(BOB);
    await createArticle(aliceToken, { title: "Alice's Article" });

    const res = await request(server).get(`/api/articles?author=${ALICE.username}`);

    expect(res.status).toBe(200);
    expect(res.body.articles).toHaveLength(1);
    expect(res.body.articles[0].author.username).toBe(ALICE.username);
  });

  it("filters articles by favorited username", async () => {
    const aliceToken = await registerAndGetToken(ALICE);
    const bobToken = await registerAndGetToken(BOB);
    const article = await createArticle(aliceToken, { title: "Favorite Me" });
    await request(server)
      .post(`/api/articles/${article.slug}/favorite`)
      .set("Authorization", `Token ${bobToken}`);

    const res = await request(server).get(`/api/articles?favorited=${BOB.username}`);

    expect(res.status).toBe(200);
    expect(res.body.articles).toHaveLength(1);
    expect(res.body.articles[0].title).toBe("Favorite Me");
  });

  it("returns 400 for invalid limit query param", async () => {
    const res = await request(server).get("/api/articles?limit=notanumber");
    expect(res.status).toBe(400);
    expect(Array.isArray(res.body.errors.query)).toBe(true);
    expect(res.body.errors.query.length).toBeGreaterThan(0);
  });

  it("paginates results while preserving the total matching count", async () => {
    const token = await registerAndGetToken(ALICE);
    await createArticle(token, { title: "First paginated article" });
    await createArticle(token, { title: "Second paginated article" });
    await createArticle(token, { title: "Third paginated article" });

    const firstPage = await request(server).get(
      "/api/articles?author=alice&limit=1&offset=0"
    );
    const secondPage = await request(server).get(
      "/api/articles?author=alice&limit=1&offset=1"
    );

    expect(firstPage.status).toBe(200);
    expect(firstPage.body.articles).toHaveLength(1);
    expect(firstPage.body.articlesCount).toBe(3);
    expect(secondPage.status).toBe(200);
    expect(secondPage.body.articles).toHaveLength(1);
    expect(secondPage.body.articlesCount).toBe(3);
    expect(secondPage.body.articles[0].slug).not.toBe(
      firstPage.body.articles[0].slug
    );
  });
});

describe("GET /api/articles/feed", () => {
  it("returns 200 with articles from followed authors", async () => {
    const aliceToken = await registerAndGetToken(ALICE);
    const bobToken = await registerAndGetToken(BOB);
    await createArticle(aliceToken, { title: "Alice's Feed Article" });
    await request(server)
      .post(`/api/profiles/${ALICE.username}/follow`)
      .set("Authorization", `Token ${bobToken}`);

    const res = await request(server)
      .get("/api/articles/feed")
      .set("Authorization", `Token ${bobToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.articles)).toBe(true);
    expect(res.body.articlesCount).toBe(1);
    expect(res.body.articles[0].author.username).toBe(ALICE.username);
  });

  it("returns 401 without a token", async () => {
    const res = await request(server).get("/api/articles/feed");
    expect(res.status).toBe(401);
  });
});

describe("GET /api/articles/:slug", () => {
  it("returns 200 with the article", async () => {
    const token = await registerAndGetToken(ALICE);
    const article = await createArticle(token);

    const res = await request(server).get(`/api/articles/${article.slug}`);

    expect(res.status).toBe(200);
    expect(res.body.article).toBeDefined();
    assertArticleShape(res.body.article);
    expect(res.body.article.slug).toBe(article.slug);
  });

  it("returns 404 when the article does not exist", async () => {
    const res = await request(server).get("/api/articles/non-existent-slug");
    expect(res.status).toBe(404);
  });

  it("personalizes favorited and following fields for the authenticated reader", async () => {
    const aliceToken = await registerAndGetToken(ALICE);
    const bobToken = await registerAndGetToken(BOB);
    const article = await createArticle(aliceToken);

    await request(server)
      .post(`/api/profiles/${ALICE.username}/follow`)
      .set("Authorization", `Token ${bobToken}`);
    await request(server)
      .post(`/api/articles/${article.slug}/favorite`)
      .set("Authorization", `Token ${bobToken}`);

    const detailRes = await request(server)
      .get(`/api/articles/${article.slug}`)
      .set("Authorization", `Token ${bobToken}`);
    const listRes = await request(server)
      .get(`/api/articles?author=${ALICE.username}`)
      .set("Authorization", `Token ${bobToken}`);

    expect(detailRes.status).toBe(200);
    expect(detailRes.body.article.favorited).toBe(true);
    expect(detailRes.body.article.author.following).toBe(true);
    expect(listRes.status).toBe(200);
    expect(listRes.body.articles[0].favorited).toBe(true);
    expect(listRes.body.articles[0].author.following).toBe(true);
  });
});

describe("POST /api/articles", () => {
  it("returns 201 with the created article", async () => {
    const token = await registerAndGetToken(ALICE);

    const res = await request(server)
      .post("/api/articles")
      .set("Authorization", `Token ${token}`)
      .send({
        article: {
          title: "New Article",
          description: "A description",
          body: "The body",
          tagList: ["tag1", "tag2"],
        },
      });

    expect(res.status).toBe(201);
    expect(res.body.article).toBeDefined();
    assertArticleShape(res.body.article);
    expect(res.body.article.title).toBe("New Article");
    expect(res.body.article.tagList).toContain("tag1");
    expect(res.body.article.author.username).toBe(ALICE.username);
  });

  it("returns 201 without tagList", async () => {
    const token = await registerAndGetToken(ALICE);

    const res = await request(server)
      .post("/api/articles")
      .set("Authorization", `Token ${token}`)
      .send({
        article: {
          title: "No Tags Article",
          description: "desc",
          body: "body",
        },
      });

    expect(res.status).toBe(201);
    expect(res.body.article.tagList).toEqual([]);
  });

  it("returns 401 without a token", async () => {
    const res = await request(server)
      .post("/api/articles")
      .send({ article: { title: "t", description: "d", body: "b" } });

    expect(res.status).toBe(401);
  });

  it("returns 400 when title is missing", async () => {
    const token = await registerAndGetToken(ALICE);

    const res = await request(server)
      .post("/api/articles")
      .set("Authorization", `Token ${token}`)
      .send({ article: { description: "d", body: "b" } });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it("returns 400 when description is missing", async () => {
    const token = await registerAndGetToken(ALICE);

    const res = await request(server)
      .post("/api/articles")
      .set("Authorization", `Token ${token}`)
      .send({ article: { title: "t", body: "b" } });

    expect(res.status).toBe(400);
  });

  it("returns 400 when body is missing", async () => {
    const token = await registerAndGetToken(ALICE);

    const res = await request(server)
      .post("/api/articles")
      .set("Authorization", `Token ${token}`)
      .send({ article: { title: "t", description: "d" } });

    expect(res.status).toBe(400);
  });
});

describe("PUT /api/articles/:slug", () => {
  it("returns 200 with updated article", async () => {
    const token = await registerAndGetToken(ALICE);
    const article = await createArticle(token);

    const res = await request(server)
      .put(`/api/articles/${article.slug}`)
      .set("Authorization", `Token ${token}`)
      .send({ article: { title: "Updated Title" } });

    expect(res.status).toBe(200);
    expect(res.body.article.title).toBe("Updated Title");
  });

  it("returns 403 when a different user tries to update", async () => {
    const aliceToken = await registerAndGetToken(ALICE);
    const bobToken = await registerAndGetToken(BOB);
    const article = await createArticle(aliceToken);

    const res = await request(server)
      .put(`/api/articles/${article.slug}`)
      .set("Authorization", `Token ${bobToken}`)
      .send({ article: { title: "Hijacked Title" } });

    expect(res.status).toBe(403);
  });

  it("returns 401 without a token", async () => {
    const token = await registerAndGetToken(ALICE);
    const article = await createArticle(token);

    const res = await request(server)
      .put(`/api/articles/${article.slug}`)
      .send({ article: { title: "Updated" } });

    expect(res.status).toBe(401);
  });

  it("returns 404 when updating a missing article", async () => {
    const token = await registerAndGetToken(ALICE);

    const res = await request(server)
      .put("/api/articles/non-existent-slug")
      .set("Authorization", `Token ${token}`)
      .send({ article: { title: "Updated Title" } });

    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/articles/:slug", () => {
  it("returns 200 with the deleted article", async () => {
    const token = await registerAndGetToken(ALICE);
    const article = await createArticle(token);

    const res = await request(server)
      .delete(`/api/articles/${article.slug}`)
      .set("Authorization", `Token ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.article).toBeDefined();
    expect(res.body.article.slug).toBe(article.slug);
  });

  it("returns 403 when a different user tries to delete", async () => {
    const aliceToken = await registerAndGetToken(ALICE);
    const bobToken = await registerAndGetToken(BOB);
    const article = await createArticle(aliceToken);

    const res = await request(server)
      .delete(`/api/articles/${article.slug}`)
      .set("Authorization", `Token ${bobToken}`);

    expect(res.status).toBe(403);
  });

  it("returns 401 without a token", async () => {
    const token = await registerAndGetToken(ALICE);
    const article = await createArticle(token);

    const res = await request(server).delete(`/api/articles/${article.slug}`);

    expect(res.status).toBe(401);
  });

  it("returns 404 when deleting a missing article", async () => {
    const token = await registerAndGetToken(ALICE);

    const res = await request(server)
      .delete("/api/articles/non-existent-slug")
      .set("Authorization", `Token ${token}`);

    expect(res.status).toBe(404);
  });
});

describe("POST /api/articles/:slug/favorite", () => {
  it("returns 200 with favorited=true", async () => {
    const aliceToken = await registerAndGetToken(ALICE);
    const bobToken = await registerAndGetToken(BOB);
    const article = await createArticle(aliceToken);

    const res = await request(server)
      .post(`/api/articles/${article.slug}/favorite`)
      .set("Authorization", `Token ${bobToken}`);

    expect(res.status).toBe(200);
    expect(res.body.article.favorited).toBe(true);
    expect(res.body.article.favoritesCount).toBe(1);
  });

  it("returns 401 without a token", async () => {
    const token = await registerAndGetToken(ALICE);
    const article = await createArticle(token);

    const res = await request(server).post(
      `/api/articles/${article.slug}/favorite`
    );

    expect(res.status).toBe(401);
  });

  it("returns 404 when favoriting a missing article", async () => {
    const token = await registerAndGetToken(ALICE);

    const res = await request(server)
      .post("/api/articles/non-existent-slug/favorite")
      .set("Authorization", `Token ${token}`);

    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/articles/:slug/favorite", () => {
  it("returns 200 with favorited=false after unfavoriting", async () => {
    const aliceToken = await registerAndGetToken(ALICE);
    const bobToken = await registerAndGetToken(BOB);
    const article = await createArticle(aliceToken);
    await request(server)
      .post(`/api/articles/${article.slug}/favorite`)
      .set("Authorization", `Token ${bobToken}`);

    const res = await request(server)
      .delete(`/api/articles/${article.slug}/favorite`)
      .set("Authorization", `Token ${bobToken}`);

    expect(res.status).toBe(200);
    expect(res.body.article.favorited).toBe(false);
    expect(res.body.article.favoritesCount).toBe(0);
  });

  it("returns 401 without a token", async () => {
    const token = await registerAndGetToken(ALICE);
    const article = await createArticle(token);

    const res = await request(server).delete(
      `/api/articles/${article.slug}/favorite`
    );

    expect(res.status).toBe(401);
  });

  it("returns 404 when unfavoriting a missing article", async () => {
    const token = await registerAndGetToken(ALICE);

    const res = await request(server)
      .delete("/api/articles/non-existent-slug/favorite")
      .set("Authorization", `Token ${token}`);

    expect(res.status).toBe(404);
  });
});
