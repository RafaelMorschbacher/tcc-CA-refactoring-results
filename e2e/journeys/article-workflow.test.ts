import request from "supertest";
import { Server } from "http";
import app from "../../src/frameworks/http/app";
import { clearDatabase, disconnectDb } from "../helpers/db";

let server: Server;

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

describe("Article workflow journey", () => {
  it("register → create article → read it → update it → verify update → list includes it → delete it → confirm gone", async () => {
    // Step 1: Register author
    const regRes = await request(server)
      .post("/api/users")
      .send({
        user: {
          username: "author",
          email: "author@test.com",
          password: "pass123",
        },
      });

    expect(regRes.status).toBe(201);
    const token = regRes.body.user.token as string;

    // Step 2: Create an article with tags
    const createRes = await request(server)
      .post("/api/articles")
      .set("Authorization", `Token ${token}`)
      .send({
        article: {
          title: "My Journey Article",
          description: "Testing the full article lifecycle",
          body: "Article body goes here",
          tagList: ["journey", "testing"],
        },
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.article.title).toBe("My Journey Article");
    expect(createRes.body.article.description).toBe("Testing the full article lifecycle");
    expect(createRes.body.article.body).toBe("Article body goes here");
    expect(createRes.body.article.tagList).toContain("journey");
    expect(createRes.body.article.tagList).toContain("testing");
    expect(createRes.body.article.author.username).toBe("author");
    expect(createRes.body.article.favorited).toBe(false);
    expect(createRes.body.article.favoritesCount).toBe(0);

    const slug = createRes.body.article.slug as string;
    expect(slug).toBeDefined();

    // Step 3: Read the article back by slug
    const getRes = await request(server).get(`/api/articles/${slug}`);

    expect(getRes.status).toBe(200);
    expect(getRes.body.article.slug).toBe(slug);
    expect(getRes.body.article.title).toBe("My Journey Article");
    expect(getRes.body.article.author.username).toBe("author");

    // Step 4: Update the article title and body
    const updateRes = await request(server)
      .put(`/api/articles/${slug}`)
      .set("Authorization", `Token ${token}`)
      .send({
        article: {
          title: "My Updated Journey Article",
          body: "Updated body content",
        },
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.article.title).toBe("My Updated Journey Article");
    expect(updateRes.body.article.body).toBe("Updated body content");
    expect(updateRes.body.article.description).toBe("Testing the full article lifecycle");

    const updatedSlug = updateRes.body.article.slug as string;

    // Step 5: Read the article again to confirm update persisted
    const getUpdatedRes = await request(server).get(`/api/articles/${updatedSlug}`);

    expect(getUpdatedRes.status).toBe(200);
    expect(getUpdatedRes.body.article.title).toBe("My Updated Journey Article");
    expect(getUpdatedRes.body.article.body).toBe("Updated body content");

    // Step 6: Article should appear in the global list
    const listRes = await request(server).get(`/api/articles?author=author`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.articlesCount).toBe(1);
    expect(listRes.body.articles[0].slug).toBe(updatedSlug);

    // Step 7: Delete the article
    const deleteRes = await request(server)
      .delete(`/api/articles/${updatedSlug}`)
      .set("Authorization", `Token ${token}`);

    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.article.slug).toBe(updatedSlug);

    // Step 8: Article is gone — GET returns 404
    const getMissingRes = await request(server).get(`/api/articles/${updatedSlug}`);

    expect(getMissingRes.status).toBe(404);

    // Step 9: Global list no longer includes the article
    const listAfterDeleteRes = await request(server).get(`/api/articles?author=author`);

    expect(listAfterDeleteRes.status).toBe(200);
    expect(listAfterDeleteRes.body.articlesCount).toBe(0);
  });
});
