import { PrismaClientKnownRequestError } from "@prisma/client/runtime";
import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "express-jwt";
import { logger } from "./logger";

export function prismaErrorHandler(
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
      return res.status(422).json({
        errors: [`${err.meta?.cause}`],
      });
    default:
      logger.debug(
        `Unhandled error with code ${err.code} in prismaErrorHandler`
      );
      return res.sendStatus(500);
  }
}

export function generalErrorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  logger.error(`Unhandled error in generalErrorHandler`);
  logger.error(`${err.message}\n${err.name}\n${err.stack}`);

  if (err.message === "Article not found" || err.message === "User not found" || err.message === "Profile not found") {
    return res.status(404).json({ errors: { body: ["Not found"] } });
  }
  if (err.message === "Forbidden") {
    return res.status(403).json({ errors: { body: ["Forbidden"] } });
  }
  if (err.message === "Invalid email or password") {
    return res.status(422).json({ errors: { "email or password": [err.message] } });
  }

  return res.sendStatus(500);
}

export function authErrorHandler(
  err: Error,
  _req: Request,
  res: Response,
  next: NextFunction
) {
  if (!(err instanceof UnauthorizedError)) return next(err);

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
}
