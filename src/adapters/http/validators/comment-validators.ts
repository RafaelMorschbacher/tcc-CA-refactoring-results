import { NextFunction, Response } from "express";
import { Request } from "express-jwt";

/**
 * Validates the request body for the comment creation route.
 */
export function commentCreateValidator(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const comment = req.body.comment;
  if (!comment)
    return res
      .status(400)
      .json({ errors: { body: ["the body must contain a comment object"] } });
  if (typeof comment != "object")
    return res
      .status(400)
      .json({ errors: { body: ["the comment  must be an object"] } });
  const body = comment.body;
  if (!body || typeof body != "string")
    return res.status(400).json({
      errors: {
        body: ["there must be a body string property in the comment object"],
      },
    });
  next();
}
