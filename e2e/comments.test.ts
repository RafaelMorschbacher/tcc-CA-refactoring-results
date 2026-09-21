import request from "supertest";
import { Server } from "http";
import app from "../src/frameworks/http/app";
import { clearDatabase, disconnectDb } from "./helpers/db";

let server: Server;

const ALICE = { username: "alice", email: "alice@test.com", password: "pass123" };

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

async function setupArticle() {
  const userRes = await request(server).post("/api/users").send({ user: ALICE });
  const token = userRes.body.user.token as string;
  const artRes = await request(server)
    .post("/api/articles")
    .set("Authorization", `Token ${token}`)
    .send({
      article: {
        title: "Article For Comments",
        description: "desc",
        body: "body",
      },
    });
  return { token, slug: artRes.body.article.slug as string };
}

describe("POST /api/articles/:slug/comments", () => {
  it("returns 201 with the created comment", async () => {
    const { token, slug } = await setupArticle();

    const res = await request(server)
      .post(`/api/articles/${slug}/comments`)
      .set("Authorization", `Token ${token}`)
      .send({ comment: { body: "Great article!" } });

    expect(res.status).toBe(201);
    expect(res.body.comment).toBeDefined();
    expect(res.body.comment.body).toBe("Great article!");
    expect(typeof res.body.comment.id).toBe("number");
    expect(res.body.comment.createdAt).toBeDefined();
    expect(res.body.comment.updatedAt).toBeDefined();
    expect(res.body.comment.author).toBeDefined();
    expect(res.body.comment.author.username).toBe(ALICE.username);
  });

  it("returns 401 without a token", async () => {
    const { slug } = await setupArticle();

    const res = await request(server)
      .post(`/api/articles/${slug}/comments`)
      .send({ comment: { body: "Hi" } });

    expect(res.status).toBe(401);
  });

  it("returns 400 when body is missing", async () => {
    const { token, slug } = await setupArticle();

    const res = await request(server)
      .post(`/api/articles/${slug}/comments`)
      .set("Authorization", `Token ${token}`)
      .send({ comment: {} });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });
});

describe("GET /api/articles/:slug/comments", () => {
  it("returns 200 with comments array", async () => {
    const { token, slug } = await setupArticle();
    await request(server)
      .post(`/api/articles/${slug}/comments`)
      .set("Authorization", `Token ${token}`)
      .send({ comment: { body: "First comment" } });

    const res = await request(server).get(`/api/articles/${slug}/comments`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.comments)).toBe(true);
    expect(res.body.comments).toHaveLength(1);
    expect(res.body.comments[0].body).toBe("First comment");
  });

  it("returns 200 with empty array when no comments exist", async () => {
    const { slug } = await setupArticle();

    const res = await request(server).get(`/api/articles/${slug}/comments`);

    expect(res.status).toBe(200);
    expect(res.body.comments).toHaveLength(0);
  });
});

describe("DELETE /api/articles/:slug/comments/:id", () => {
  it("returns 200 with the deleted comment", async () => {
    const { token, slug } = await setupArticle();
    const createRes = await request(server)
      .post(`/api/articles/${slug}/comments`)
      .set("Authorization", `Token ${token}`)
      .send({ comment: { body: "To be deleted" } });
    const commentId = createRes.body.comment.id;

    const res = await request(server)
      .delete(`/api/articles/${slug}/comments/${commentId}`)
      .set("Authorization", `Token ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.comment).toBeDefined();
    expect(res.body.comment.id).toBe(commentId);
  });

  it("returns 422 and preserves the comment when a different user tries to delete it", async () => {
    const { token, slug } = await setupArticle();
    const createRes = await request(server)
      .post(`/api/articles/${slug}/comments`)
      .set("Authorization", `Token ${token}`)
      .send({ comment: { body: "Author-owned comment" } });
    const commentId = createRes.body.comment.id;

    const otherUserRes = await request(server).post("/api/users").send({
      user: {
        username: "other-user",
        email: "other-user@test.com",
        password: "pass456",
      },
    });

    const deleteRes = await request(server)
      .delete(`/api/articles/${slug}/comments/${commentId}`)
      .set("Authorization", `Token ${otherUserRes.body.user.token}`);

    expect(deleteRes.status).toBe(422);

    const commentsRes = await request(server).get(
      `/api/articles/${slug}/comments`
    );
    expect(commentsRes.status).toBe(200);
    expect(commentsRes.body.comments).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: commentId })])
    );
  });

  it("returns 401 without a token", async () => {
    const { token, slug } = await setupArticle();
    const createRes = await request(server)
      .post(`/api/articles/${slug}/comments`)
      .set("Authorization", `Token ${token}`)
      .send({ comment: { body: "Comment" } });
    const commentId = createRes.body.comment.id;

    const res = await request(server).delete(
      `/api/articles/${slug}/comments/${commentId}`
    );

    expect(res.status).toBe(401);
  });
});
