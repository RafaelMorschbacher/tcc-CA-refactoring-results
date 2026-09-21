import type { NextFunction, Request, Response } from "express";

export function generalErrorHandler(
  _err: Error,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
) {
  return res.sendStatus(500);
}
