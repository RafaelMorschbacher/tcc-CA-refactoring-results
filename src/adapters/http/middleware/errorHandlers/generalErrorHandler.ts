import { NextFunction, Request, Response } from "express";
import { Logger } from "../../../logging/Logger";

/**
 * Builds the last-resort middleware that handles any error not dealt with by a
 * more specific handler.
 */
export default function makeGeneralErrorHandler(logger: Logger) {
  return function generalErrorHandler(
    err: Error,
    _req: Request,
    res: Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: NextFunction
  ) {
    // This is an unknown type of error.
    logger.error(`Unhandled error in generalErrorHandler`);
    logger.error(`${err.message}\n${err.name}\n${err.stack}`);
    return res.sendStatus(500);
  };
}
