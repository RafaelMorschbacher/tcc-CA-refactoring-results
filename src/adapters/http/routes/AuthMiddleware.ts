import { RequestHandler } from "express";

/**
 * The authentication middlewares a router needs, injected by the composition
 * root. Their concrete implementation (express-jwt configured with the app
 * secret) lives in Frameworks & Drivers; routers depend only on the shape.
 */
export interface AuthMiddleware {
  /** Rejects the request when no valid credentials are present. */
  authenticate: RequestHandler;
  /** Attaches credentials when present but never rejects the request. */
  optionalAuthenticate: RequestHandler;
}
