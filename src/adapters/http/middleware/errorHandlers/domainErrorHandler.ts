import { NextFunction, Request, Response } from "express";
import {
  ForbiddenError,
  InternalError,
  NotFoundError,
  UnauthorizedError,
} from "../../../../core/entities/errors";

/**
 * Middleware that translates the domain error taxonomy into HTTP status codes.
 *
 * Use cases signal failures by throwing framework-agnostic domain errors; this
 * adapter maps them onto the transport, mirroring the status codes the original
 * controllers returned directly (401/403/404/500).
 */
export default function domainErrorHandler(
  err: Error,
  _req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof UnauthorizedError) return res.sendStatus(401);
  if (err instanceof ForbiddenError) return res.sendStatus(403);
  if (err instanceof NotFoundError) return res.sendStatus(404);
  if (err instanceof InternalError) return res.sendStatus(500);
  return next(err);
}
