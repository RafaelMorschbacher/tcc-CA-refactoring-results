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

describe("GET /api/profiles/:username", () => {
  it("returns 200 with profile when unauthenticated", async () => {
    await registerAndGetToken(ALICE);

    const res = await request(server).get(`/api/profiles/${ALICE.username}`);

    expect(res.status).toBe(200);
    expect(res.body.profile).toBeDefined();
    expect(res.body.profile.username).toBe(ALICE.username);
    expect(res.body.profile.following).toBe(false);
    expect(res.body.profile).toHaveProperty("bio");
    expect(res.body.profile).toHaveProperty("image");
  });

  it("returns following=true when the requester follows the profile", async () => {
    await registerAndGetToken(ALICE);
    const bobToken = await registerAndGetToken(BOB);
    await request(server)
      .post(`/api/profiles/${ALICE.username}/follow`)
      .set("Authorization", `Token ${bobToken}`);

    const res = await request(server)
      .get(`/api/profiles/${ALICE.username}`)
      .set("Authorization", `Token ${bobToken}`);

    expect(res.status).toBe(200);
    expect(res.body.profile.following).toBe(true);
  });

  it("returns 404 when the profile does not exist", async () => {
    const res = await request(server).get("/api/profiles/nobody");
    expect(res.status).toBe(404);
  });
});

describe("POST /api/profiles/:username/follow", () => {
  it("returns 200 with following=true after following", async () => {
    await registerAndGetToken(ALICE);
    const bobToken = await registerAndGetToken(BOB);

    const res = await request(server)
      .post(`/api/profiles/${ALICE.username}/follow`)
      .set("Authorization", `Token ${bobToken}`);

    expect(res.status).toBe(200);
    expect(res.body.profile.username).toBe(ALICE.username);
    expect(res.body.profile.following).toBe(true);
  });

  it("returns 401 without a token", async () => {
    await registerAndGetToken(ALICE);

    const res = await request(server).post(
      `/api/profiles/${ALICE.username}/follow`
    );

    expect(res.status).toBe(401);
  });

  it("keeps the profile followed when the same user follows twice", async () => {
    await registerAndGetToken(ALICE);
    const bobToken = await registerAndGetToken(BOB);

    const firstFollowRes = await request(server)
      .post(`/api/profiles/${ALICE.username}/follow`)
      .set("Authorization", `Token ${bobToken}`);
    const secondFollowRes = await request(server)
      .post(`/api/profiles/${ALICE.username}/follow`)
      .set("Authorization", `Token ${bobToken}`);

    expect(firstFollowRes.status).toBe(200);
    expect(secondFollowRes.status).toBe(200);
    expect(secondFollowRes.body.profile.following).toBe(true);
  });
});

describe("DELETE /api/profiles/:username/follow", () => {
  it("returns 200 with following=false after unfollowing", async () => {
    await registerAndGetToken(ALICE);
    const bobToken = await registerAndGetToken(BOB);
    await request(server)
      .post(`/api/profiles/${ALICE.username}/follow`)
      .set("Authorization", `Token ${bobToken}`);

    const res = await request(server)
      .delete(`/api/profiles/${ALICE.username}/follow`)
      .set("Authorization", `Token ${bobToken}`);

    expect(res.status).toBe(200);
    expect(res.body.profile.following).toBe(false);
  });

  it("returns 401 without a token", async () => {
    await registerAndGetToken(ALICE);

    const res = await request(server).delete(
      `/api/profiles/${ALICE.username}/follow`
    );

    expect(res.status).toBe(401);
  });

  it("keeps the profile unfollowed when the same user unfollows twice", async () => {
    await registerAndGetToken(ALICE);
    const bobToken = await registerAndGetToken(BOB);
    await request(server)
      .post(`/api/profiles/${ALICE.username}/follow`)
      .set("Authorization", `Token ${bobToken}`);

    const firstUnfollowRes = await request(server)
      .delete(`/api/profiles/${ALICE.username}/follow`)
      .set("Authorization", `Token ${bobToken}`);
    const secondUnfollowRes = await request(server)
      .delete(`/api/profiles/${ALICE.username}/follow`)
      .set("Authorization", `Token ${bobToken}`);

    expect(firstUnfollowRes.status).toBe(200);
    expect(secondUnfollowRes.status).toBe(200);
    expect(secondUnfollowRes.body.profile.following).toBe(false);
  });
});
