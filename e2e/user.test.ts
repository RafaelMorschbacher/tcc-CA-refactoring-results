import request from "supertest";
import { Server } from "http";
import app from "../src/frameworks/http/app";
import { clearDatabase, disconnectDb } from "./helpers/db";

let server: Server;
let token: string;

const USER = {
  username: "alice",
  email: "alice@test.com",
  password: "password123",
};

beforeAll((done) => {
  server = app.listen(0, done);
});

afterAll(async () => {
  await disconnectDb();
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

beforeEach(async () => {
  await clearDatabase();
  const res = await request(server).post("/api/users").send({ user: USER });
  token = res.body.user.token;
});

describe("GET /api/user", () => {
  it("returns 200 with the current user when authenticated", async () => {
    const res = await request(server)
      .get("/api/user")
      .set("Authorization", `Token ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.email).toBe(USER.email);
    expect(res.body.user.username).toBe(USER.username);
    expect(res.body.user.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
  });

  it("returns 401 without a token", async () => {
    const res = await request(server).get("/api/user");
    expect(res.status).toBe(401);
  });
});

describe("PUT /api/user", () => {
  it("returns 200 and updated bio", async () => {
    const res = await request(server)
      .put("/api/user")
      .set("Authorization", `Token ${token}`)
      .send({ user: { bio: "New bio" } });

    expect(res.status).toBe(200);
    expect(res.body.user.bio).toBe("New bio");
    expect(res.body.user.email).toBe(USER.email);
    expect(res.body.user.token).toBeDefined();
  });

  it("returns 200 and updated email", async () => {
    const res = await request(server)
      .put("/api/user")
      .set("Authorization", `Token ${token}`)
      .send({ user: { email: "newalice@test.com" } });

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe("newalice@test.com");
  });

  it("returns 200 and updated image", async () => {
    const res = await request(server)
      .put("/api/user")
      .set("Authorization", `Token ${token}`)
      .send({ user: { image: "https://example.com/avatar.png" } });

    expect(res.status).toBe(200);
    expect(res.body.user.image).toBe("https://example.com/avatar.png");
  });

  it("updates username and password, allowing login with the new password", async () => {
    const usernameRes = await request(server)
      .put("/api/user")
      .set("Authorization", `Token ${token}`)
      .send({ user: { username: "alice-renamed" } });

    expect(usernameRes.status).toBe(200);
    expect(usernameRes.body.user.username).toBe("alice-renamed");

    const passwordRes = await request(server)
      .put("/api/user")
      .set("Authorization", `Token ${usernameRes.body.user.token}`)
      .send({ user: { password: "new-password123" } });

    expect(passwordRes.status).toBe(200);

    const loginRes = await request(server).post("/api/users/login").send({
      user: { email: USER.email, password: "new-password123" },
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.username).toBe("alice-renamed");
  });

  it("returns 401 without a token", async () => {
    const res = await request(server)
      .put("/api/user")
      .send({ user: { bio: "bio" } });

    expect(res.status).toBe(401);
  });

  it("returns 400 when unknown fields are sent", async () => {
    const res = await request(server)
      .put("/api/user")
      .set("Authorization", `Token ${token}`)
      .send({ user: { unknownField: "value" } });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });
});
