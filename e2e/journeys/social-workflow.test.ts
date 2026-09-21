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

describe("Social workflow journey", () => {
  it("register two users → follow → feed populated → favorite → counts update → unfavorite → unfollow → feed empty", async () => {
    // Step 1: Register Alice (author) and Bob (reader)
    const aliceReg = await request(server)
      .post("/api/users")
      .send({ user: { username: "alice", email: "alice@test.com", password: "pass123" } });

    expect(aliceReg.status).toBe(201);
    const aliceToken = aliceReg.body.user.token as string;

    const bobReg = await request(server)
      .post("/api/users")
      .send({ user: { username: "bob", email: "bob@test.com", password: "pass456" } });

    expect(bobReg.status).toBe(201);
    const bobToken = bobReg.body.user.token as string;

    // Step 2: Alice creates an article
    const createRes = await request(server)
      .post("/api/articles")
      .set("Authorization", `Token ${aliceToken}`)
      .send({
        article: {
          title: "Alice's Social Article",
          description: "desc",
          body: "body",
          tagList: ["social"],
        },
      });

    expect(createRes.status).toBe(201);
    const articleSlug = createRes.body.article.slug as string;

    // Step 3: Bob's feed is empty — he does not follow Alice yet
    const feedBeforeFollowRes = await request(server)
      .get("/api/articles/feed")
      .set("Authorization", `Token ${bobToken}`);

    expect(feedBeforeFollowRes.status).toBe(200);
    expect(feedBeforeFollowRes.body.articlesCount).toBe(0);

    // Step 4: Bob views Alice's public profile — not yet following
    const profileBeforeRes = await request(server)
      .get("/api/profiles/alice")
      .set("Authorization", `Token ${bobToken}`);

    expect(profileBeforeRes.status).toBe(200);
    expect(profileBeforeRes.body.profile.following).toBe(false);

    // Step 5: Bob follows Alice
    const followRes = await request(server)
      .post("/api/profiles/alice/follow")
      .set("Authorization", `Token ${bobToken}`);

    expect(followRes.status).toBe(200);
    expect(followRes.body.profile.username).toBe("alice");
    expect(followRes.body.profile.following).toBe(true);

    // Step 6: Alice's profile now shows following=true from Bob's perspective
    const profileAfterRes = await request(server)
      .get("/api/profiles/alice")
      .set("Authorization", `Token ${bobToken}`);

    expect(profileAfterRes.status).toBe(200);
    expect(profileAfterRes.body.profile.following).toBe(true);

    // Step 7: Bob's feed now contains Alice's article
    const feedRes = await request(server)
      .get("/api/articles/feed")
      .set("Authorization", `Token ${bobToken}`);

    expect(feedRes.status).toBe(200);
    expect(feedRes.body.articlesCount).toBe(1);
    expect(feedRes.body.articles[0].slug).toBe(articleSlug);
    expect(feedRes.body.articles[0].author.username).toBe("alice");
    expect(feedRes.body.articles[0].author.following).toBe(true);

    // Step 8: Bob favorites the article — favoritesCount goes from 0 to 1
    const favoriteRes = await request(server)
      .post(`/api/articles/${articleSlug}/favorite`)
      .set("Authorization", `Token ${bobToken}`);

    expect(favoriteRes.status).toBe(200);
    expect(favoriteRes.body.article.favorited).toBe(true);
    expect(favoriteRes.body.article.favoritesCount).toBe(1);

    // Step 9: Alice reads her article and sees favoritesCount=1
    const aliceArticleRes = await request(server)
      .get(`/api/articles/${articleSlug}`)
      .set("Authorization", `Token ${aliceToken}`);

    expect(aliceArticleRes.status).toBe(200);
    expect(aliceArticleRes.body.article.favoritesCount).toBe(1);
    expect(aliceArticleRes.body.article.favorited).toBe(false); // Alice did not favorite her own article

    // Step 10: The article appears in Bob's favorited list
    const favoritedListRes = await request(server).get(
      `/api/articles?favorited=bob`
    );

    expect(favoritedListRes.status).toBe(200);
    expect(favoritedListRes.body.articlesCount).toBe(1);

    // Step 11: Bob unfavorites the article
    const unfavoriteRes = await request(server)
      .delete(`/api/articles/${articleSlug}/favorite`)
      .set("Authorization", `Token ${bobToken}`);

    expect(unfavoriteRes.status).toBe(200);
    expect(unfavoriteRes.body.article.favorited).toBe(false);
    expect(unfavoriteRes.body.article.favoritesCount).toBe(0);

    // Step 12: Bob unfollows Alice
    const unfollowRes = await request(server)
      .delete("/api/profiles/alice/follow")
      .set("Authorization", `Token ${bobToken}`);

    expect(unfollowRes.status).toBe(200);
    expect(unfollowRes.body.profile.following).toBe(false);

    // Step 13: Bob's feed is empty again after unfollowing Alice
    const feedAfterUnfollowRes = await request(server)
      .get("/api/articles/feed")
      .set("Authorization", `Token ${bobToken}`);

    expect(feedAfterUnfollowRes.status).toBe(200);
    expect(feedAfterUnfollowRes.body.articlesCount).toBe(0);
  });
});
