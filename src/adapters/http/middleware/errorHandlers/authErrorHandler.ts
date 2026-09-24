import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "express-jwt";
import { Logger } from "../../../logging/Logger";

/**
 * Builds middleware that translates authentication errors raised by the
 * express-jwt library into HTTP responses.
 */
export default function makeAuthErrorHandler(logger: Logger) {
  return async function authErrorHandler(
    err: Error,
    _req: Request,
    res: Response,
    next: NextFunction
  ) {
    if (!(err instanceof UnauthorizedError)) return next(err);

    // See why authorization failed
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
