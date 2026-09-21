import request from "supertest";
import { Server } from "http";
import app from "../src/frameworks/http/app";
import { clearDatabase, disconnectDb } from "./helpers/db";

let server: Server;

beforeAll(
  (done) => {
    server = app.listen(0, done);
  }
);

afterAll(async () => {
  await disconnectDb();
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

beforeEach(async () => {
  await clearDatabase();
});

const VALID_USER = {
  username: "alice",
  email: "alice@test.com",
  password: "password123",
};

describe("POST /api/users – register", () => {
  it("returns 201 with user object on valid registration", async () => {
    const res = await request(server)
      .post("/api/users")
      .send({ user: VALID_USER });

    expect(res.status).toBe(201);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.username).toBe(VALID_USER.username);
    expect(res.body.user.email).toBe(VALID_USER.email);
    expect(res.body.user.token).toBeDefined();
    expect(res.body.user.bio).toBeNull();
    expect(res.body.user.image).toBeNull();
    expect(res.body.user.password).toBeUndefined();
  });

  it("returns 400 when username is missing", async () => {
    const res = await request(server)
      .post("/api/users")
      .send({ user: { email: "a@test.com", password: "pass" } });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it("returns 400 when email is missing", async () => {
    const res = await request(server)
      .post("/api/users")
      .send({ user: { username: "alice", password: "pass" } });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it("returns 400 when password is missing", async () => {
    const res = await request(server)
      .post("/api/users")
      .send({ user: { username: "alice", email: "a@test.com" } });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it("returns 422 when email is already taken", async () => {
    await request(server).post("/api/users").send({ user: VALID_USER });
    const res = await request(server)
      .post("/api/users")
      .send({ user: { username: "other", email: VALID_USER.email, password: "pass" } });

    expect(res.status).toBe(422);
    expect(res.body.errors).toBeDefined();
  });

  it("returns 422 when username is already taken", async () => {
    await request(server).post("/api/users").send({ user: VALID_USER });
    const res = await request(server)
      .post("/api/users")
      .send({ user: { username: VALID_USER.username, email: "other@test.com", password: "pass" } });

    expect(res.status).toBe(422);
    expect(res.body.errors).toBeDefined();
  });
});

describe("POST /api/users/login – login", () => {
  beforeEach(async () => {
    await request(server).post("/api/users").send({ user: VALID_USER });
  });

  it("returns 200 with user object on valid credentials", async () => {
    const res = await request(server)
      .post("/api/users/login")
      .send({ user: { email: VALID_USER.email, password: VALID_USER.password } });

    expect(res.status).toBe(200);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.email).toBe(VALID_USER.email);
    expect(res.body.user.username).toBe(VALID_USER.username);
    expect(res.body.user.token).toBeDefined();
    expect(res.body.user.bio).toBeNull();
    expect(res.body.user.image).toBeNull();
    expect(res.body.user.password).toBeUndefined();
  });

  it("returns 404 when user does not exist", async () => {
    const res = await request(server)
      .post("/api/users/login")
      .send({ user: { email: "nobody@test.com", password: "pass" } });

    expect(res.status).toBe(404);
  });

  it("returns 403 when password is wrong", async () => {
    const res = await request(server)
      .post("/api/users/login")
      .send({ user: { email: VALID_USER.email, password: "wrong-password" } });

    expect(res.status).toBe(403);
  });

  it("returns 400 when email is missing", async () => {
    const res = await request(server)
      .post("/api/users/login")
      .send({ user: { password: "pass" } });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it("returns 400 when password is missing", async () => {
    const res = await request(server)
      .post("/api/users/login")
      .send({ user: { email: VALID_USER.email } });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });
});
