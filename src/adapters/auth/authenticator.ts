import { expressjwt as jwt } from "express-jwt";
import type { Request } from "express";

function getTokenInHeader(req: Request) {
  const authorization = req.headers.authorization;
  if (!authorization) return;
  const parts = authorization.split(" ");
  if (parts.length !== 2) return;
  const [tag, token] = parts;
  if (tag === "Token" || tag === "Bearer") return token;
  return;
}

export function createAuthMiddleware(secret: string) {
  return {
    authenticate: jwt({
      algorithms: ["HS256"],
      secret,
      getToken: getTokenInHeader,
    }),
    optionalAuthenticate: jwt({
      algorithms: ["HS256"],
      secret,
      credentialsRequired: false,
      getToken: getTokenInHeader,
    }),
  };
}
