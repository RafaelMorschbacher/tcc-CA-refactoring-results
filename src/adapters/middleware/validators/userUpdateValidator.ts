import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import { ValidationError } from "../validationError";

export default async function userUpdateValidator(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const errors: ValidationError = {};
  errors.body = [];

  if (!req.body) {
    errors.body.push("can't be empty");
    return res.status(400).json({ errors });
  }

  const { user } = req.body;
  if (!user) {
    errors.body.push("user property must exist");
    return res.status(400).json({ errors });
  }

  if (typeof user != "object") {
    errors.body.push("user must be an object");
    return res.status(400).json({ errors });
  }

  const optional_fields = ["email", "username", "password", "image", "bio"];
  for (const key of Object.keys(user)) {
    if (typeof key != "string" && key in optional_fields) {
      errors.body.push(`${key} must be of type string`);
    }
    if (!optional_fields.includes(key)) {
      errors.body.push(`${key} is not one of the fields accepted`);
    }
  }

  if (errors.body.length) return res.status(400).json({ errors });
  next();
}
