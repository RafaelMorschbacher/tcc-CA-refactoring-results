import { NextFunction, Request, Response } from "express";
import { UnauthorizedError as JwtUnauthorizedError } from "express-jwt";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime";
import {
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "../../../core/entities/errors";

/** Minimal logging contract the error handlers depend on. */
export interface Logger {
  error(message: string): void;
  debug(message: string): void;
}

/**
 * Translates domain errors thrown by use cases into HTTP status codes,
 * keeping the core free of any HTTP knowledge.
 */
export function domainErrorHandler(
  err: Error,
  _req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof NotFoundError) return res.sendStatus(404);
  if (err instanceof ForbiddenError) return res.sendStatus(403);
  if (err instanceof UnauthorizedError) return res.sendStatus(401);
  return next(err);
}

/** Handles authentication errors raised by express-jwt. */
export function makeAuthErrorHandler(logger: Logger) {
  return function authErrorHandler(
    err: Error,
    _req: Request,
    res: Response,
    next: NextFunction
  ) {
    if (!(err instanceof JwtUnauthorizedError)) return next(err);

    logger.debug(`Authorization failed due to ${err.code}`);
    switch (err.code) {
      case "credentials_required":
        return res.sendStatus(401);
      case "credentials_bad_scheme":
        return res.status(400).json({
          errors: { header: ["authorization token with bad scheme"] },
        });
      case "invalid_token":
        return res
          .status(401)
          .json({ errors: { header: ["authorization token is invalid"] } });
      default:
        logger.error(`Unhandled UnauthorizedError with code ${err.code}`);
        return res.sendStatus(500);
    }
  };
}

/** Handles known Prisma errors, mapping them to API responses. */
export function makePrismaErrorHandler(logger: Logger) {
  return function prismaErrorHandler(
    err: Error,
    _req: Request,
    res: Response,
    next: NextFunction
  ) {
    if (!(err instanceof PrismaClientKnownRequestError)) return next(err);

    logger.debug(`treating PrismaKnowRequestError with code ${err.code}`);
    switch (err.code) {
      case "P2002":
        return res
          .status(422)
          .json({ errors: [`the field ${err.meta?.target} is not unique`] });
      case "P2025":
        return res.status(422).json({ errors: [`${err.meta?.cause}`] });
      default:
        logger.debug(
          `Unhandled error with code ${err.code} in prismaErrorHandler`
        );
        return res.sendStatus(500);
    }
  };
}

/** Last line of defense for unhandled errors. */
export function makeGeneralErrorHandler(logger: Logger) {
  return function generalErrorHandler(
    err: Error,
    _req: Request,
    res: Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: NextFunction
  ) {
    logger.error(`Unhandled error in generalErrorHandler`);
    logger.error(`${err.message}\n${err.name}\n${err.stack}`);
    return res.sendStatus(500);
  };
}
