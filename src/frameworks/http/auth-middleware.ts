import { Request } from "express";
import { expressjwt as jwt } from "express-jwt";

/**
 * Extracts a bearer/token credential from the `Authorization` header.
 * @param req Request
 * @returns the token or undefined
 */
function getTokenInHeader(req: Request) {
  const authorization = req.headers.authorization;
  if (!authorization) return;
  if (authorization.split(" ").length != 2) return;
  const [tag, token] = authorization.split(" ");
  if (tag === "Token" || tag === "Bearer") return token;
  return;
}

/**
 * Builds the express-jwt authentication middleware from the given signing
 * secret. Returns both the required and optional variants.
 *
 * This is a Frameworks & Drivers concern (it depends on express-jwt), so the
 * secret is supplied by the composition root rather than read from the
 * environment here.
 */
export function createAuthMiddleware(secret: string) {
  // Authenticate is a middleware that throws when the user cannot authenticate.
  const authenticate = jwt({
    algorithms: ["HS256"],
    secret,
    getToken: getTokenInHeader,
  });

  // OptionalAuthenticate is a middleware where authentication is optional.
  const optionalAuthenticate = jwt({
    algorithms: ["HS256"],
    secret,
    credentialsRequired: false,
    getToken: getTokenInHeader,
  });

  return { authenticate, optionalAuthenticate };
}
