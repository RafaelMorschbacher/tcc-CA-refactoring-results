import { Request } from "express";
import { expressjwt as jwt } from "express-jwt";
import { AuthMiddleware } from "../../adapters/http/routes/AuthMiddleware";

/**
 * Extracts the bearer/token credential from the `Authorization` header.
 * @returns the token, or undefined when absent or malformed.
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
 * Builds the express-jwt authentication middlewares configured with the app
 * secret. Returns the {@link AuthMiddleware} shape the routers depend on.
 */
export default function createAuthentication(secret: string): AuthMiddleware {
  // Rejects the request when no valid credentials are present.
  const authenticate = jwt({
    algorithms: ["HS256"],
    secret,
    getToken: getTokenInHeader,
  });

  // Attaches credentials when present but never rejects the request.
  const optionalAuthenticate = jwt({
    algorithms: ["HS256"],
    secret,
    credentialsRequired: false,
    getToken: getTokenInHeader,
  });

  return { authenticate, optionalAuthenticate };
}
