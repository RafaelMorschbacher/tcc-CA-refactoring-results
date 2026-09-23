import { NextFunction, Response } from "express";
import {
  ForbiddenError,
  InternalError,
  NotFoundError,
  UnauthorizedError,
} from "../../core/errors";

/**
 * Translates a domain error into its HTTP status code. Any error that is not a
 * recognized domain error is forwarded to the framework error-handling
 * middleware via `next`.
 */
export function respondWithError(
  error: unknown,
  res: Response,
  next: NextFunction
): void {
  if (error instanceof UnauthorizedError) {
    res.sendStatus(401);
    return;
  }
  if (error instanceof ForbiddenError) {
    res.sendStatus(403);
    return;
  }
  if (error instanceof NotFoundError) {
    res.sendStatus(404);
    return;
  }
  if (error instanceof InternalError) {
    res.sendStatus(500);
    return;
  }
  next(error);
}
