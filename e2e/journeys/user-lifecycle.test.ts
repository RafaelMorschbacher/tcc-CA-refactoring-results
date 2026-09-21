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

describe("User lifecycle journey", () => {
  it("register → login → get self → update profile → verify persistence → view public profile", async () => {
    // Step 1: Register a new user
    const registerRes = await request(server)
      .post("/api/users")
      .send({
        user: {
          username: "journeyuser",
          email: "journey@test.com",
          password: "secret123",
        },
      });

    expect(registerRes.status).toBe(201);
    expect(registerRes.body.user.username).toBe("journeyuser");
    expect(registerRes.body.user.email).toBe("journey@test.com");
    expect(registerRes.body.user.token).toBeDefined();
    expect(registerRes.body.user.bio).toBeNull();
    expect(registerRes.body.user.image).toBeNull();

    // Step 2: Log in with the same credentials, receive a fresh token
    const loginRes = await request(server)
      .post("/api/users/login")
      .send({ user: { email: "journey@test.com", password: "secret123" } });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.email).toBe("journey@test.com");
    const token = loginRes.body.user.token as string;
    expect(token).toBeDefined();

    // Step 3: Use the login token to fetch the current user
    const getMeRes = await request(server)
      .get("/api/user")
      .set("Authorization", `Token ${token}`);

    expect(getMeRes.status).toBe(200);
    expect(getMeRes.body.user.username).toBe("journeyuser");
    expect(getMeRes.body.user.email).toBe("journey@test.com");
    expect(getMeRes.body.user.bio).toBeNull();

    // Step 4: Update bio and image
    const updateRes = await request(server)
      .put("/api/user")
      .set("Authorization", `Token ${token}`)
      .send({
        user: {
          bio: "I write journey tests",
          image: "https://example.com/avatar.png",
        },
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.user.bio).toBe("I write journey tests");
    expect(updateRes.body.user.image).toBe("https://example.com/avatar.png");
    const updatedToken = updateRes.body.user.token as string;

    // Step 5: Fetch current user again to confirm changes persisted
    const getMeAgainRes = await request(server)
      .get("/api/user")
      .set("Authorization", `Token ${updatedToken}`);

    expect(getMeAgainRes.status).toBe(200);
    expect(getMeAgainRes.body.user.bio).toBe("I write journey tests");
    expect(getMeAgainRes.body.user.image).toBe("https://example.com/avatar.png");

    // Step 6: View the public profile — bio and image should be visible to anyone
    const profileRes = await request(server).get("/api/profiles/journeyuser");

    expect(profileRes.status).toBe(200);
    expect(profileRes.body.profile.username).toBe("journeyuser");
    expect(profileRes.body.profile.bio).toBe("I write journey tests");
    expect(profileRes.body.profile.image).toBe("https://example.com/avatar.png");
    expect(profileRes.body.profile.following).toBe(false);
  });
});
