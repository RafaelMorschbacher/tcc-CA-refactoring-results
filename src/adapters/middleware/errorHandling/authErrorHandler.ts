import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "express-jwt";

export default async function authErrorHandler(
  err: Error,
  _req: Request,
  res: Response,
  next: NextFunction
) {
  if (!(err instanceof UnauthorizedError)) return next(err);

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
      return res.sendStatus(500);
  }
}
