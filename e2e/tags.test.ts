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

describe("GET /api/tags", () => {
  it("returns 200 with an array of tags", async () => {
    const userRes = await request(server).post("/api/users").send({ user: ALICE });
    const token = userRes.body.user.token as string;
    await request(server)
      .post("/api/articles")
      .set("Authorization", `Token ${token}`)
      .send({
        article: {
          title: "Tagged Post",
          description: "desc",
          body: "body",
          tagList: ["javascript", "testing"],
        },
      });

    const res = await request(server).get("/api/tags");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.tags)).toBe(true);
    expect(res.body.tags).toContain("javascript");
    expect(res.body.tags).toContain("testing");
  });

  it("returns 200 with empty array when no tags exist", async () => {
    const res = await request(server).get("/api/tags");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.tags)).toBe(true);
    expect(res.body.tags).toHaveLength(0);
  });
});
