import { Request } from "express";
import { expressjwt as jwt } from "express-jwt";

/**
 * Extracts the bearer/token value from the Authorization header.
 * @param req Request
 * @returns the token or undefined
 */
function getTokenInHeader(req: Request): string | undefined {
  const authorization = req.headers.authorization;
  if (!authorization) return;
  if (authorization.split(" ").length != 2) return;
  const [tag, token] = authorization.split(" ");
  if (tag === "Token" || tag === "Bearer") return token;
  return;
}

/**
 * Builds the JWT authentication middlewares. The signing secret is injected
 * from the composition root, keeping configuration out of the adapter.
 */
export function makeAuthMiddleware(secret: string) {
  const authenticate = jwt({
    algorithms: ["HS256"],
    secret,
    getToken: getTokenInHeader,
  });

  const optionalAuthenticate = jwt({
    algorithms: ["HS256"],
    secret,
    credentialsRequired: false,
    getToken: getTokenInHeader,
  });

  return { authenticate, optionalAuthenticate };
}
