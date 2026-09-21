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

describe("Comment workflow journey", () => {
  it("register → create article → add two comments → list → delete one → verify one remains", async () => {
    // Step 1: Register a user
    const regRes = await request(server)
      .post("/api/users")
      .send({
        user: {
          username: "commenter",
          email: "commenter@test.com",
          password: "pass123",
        },
      });

    expect(regRes.status).toBe(201);
    const token = regRes.body.user.token as string;

    // Step 2: Create an article to comment on
    const articleRes = await request(server)
      .post("/api/articles")
      .set("Authorization", `Token ${token}`)
      .send({
        article: {
          title: "Article To Comment On",
          description: "desc",
          body: "body",
        },
      });

    expect(articleRes.status).toBe(201);
    const slug = articleRes.body.article.slug as string;

    // Step 3: No comments yet
    const emptyCommentsRes = await request(server).get(
      `/api/articles/${slug}/comments`
    );

    expect(emptyCommentsRes.status).toBe(200);
    expect(emptyCommentsRes.body.comments).toHaveLength(0);

    // Step 4: Add first comment
    const comment1Res = await request(server)
      .post(`/api/articles/${slug}/comments`)
      .set("Authorization", `Token ${token}`)
      .send({ comment: { body: "First comment here" } });

    expect(comment1Res.status).toBe(201);
    expect(comment1Res.body.comment.body).toBe("First comment here");
    expect(typeof comment1Res.body.comment.id).toBe("number");
    expect(comment1Res.body.comment.author.username).toBe("commenter");

    const firstCommentId = comment1Res.body.comment.id as number;

    // Step 5: Add second comment
    const comment2Res = await request(server)
      .post(`/api/articles/${slug}/comments`)
      .set("Authorization", `Token ${token}`)
      .send({ comment: { body: "Second comment here" } });

    expect(comment2Res.status).toBe(201);
    expect(comment2Res.body.comment.body).toBe("Second comment here");

    const secondCommentId = comment2Res.body.comment.id as number;
    expect(secondCommentId).not.toBe(firstCommentId);

    // Step 6: List comments — both present
    const listRes = await request(server).get(`/api/articles/${slug}/comments`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.comments).toHaveLength(2);
    const commentBodies = listRes.body.comments.map(
      (c: { body: string }) => c.body
    );
    expect(commentBodies).toContain("First comment here");
    expect(commentBodies).toContain("Second comment here");

    // Step 7: Delete the first comment
    const deleteRes = await request(server)
      .delete(`/api/articles/${slug}/comments/${firstCommentId}`)
      .set("Authorization", `Token ${token}`);

    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.comment.id).toBe(firstCommentId);
    expect(deleteRes.body.comment.body).toBe("First comment here");

    // Step 8: List comments — only the second one remains
    const listAfterRes = await request(server).get(
      `/api/articles/${slug}/comments`
    );

    expect(listAfterRes.status).toBe(200);
    expect(listAfterRes.body.comments).toHaveLength(1);
    expect(listAfterRes.body.comments[0].id).toBe(secondCommentId);
    expect(listAfterRes.body.comments[0].body).toBe("Second comment here");
  });
});
