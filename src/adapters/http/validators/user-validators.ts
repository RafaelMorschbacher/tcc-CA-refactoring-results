import { NextFunction, Request, Response } from "express";
import { ValidationError } from "./validation-error";

/**
 * Validates the request body for the user registration route.
 */
export function userRegisterValidator(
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
    errors.body.push("user object must be defined");
    return res.status(400).json({ errors });
  }

  const { password, email, username } = user;
  if (!password) {
    errors.body.push("password property in user can't be empty");
  } else if (typeof password != "string") {
    errors.body.push("password property in user must be a string");
  }

  if (!email) {
    errors.body.push("email property in user can't be empty");
  } else if (typeof email != "string") {
    errors.body.push("email property in user must be a string");
  }

  if (!username) {
    errors.body.push("username property in user can't be empty");
  } else if (typeof username != "string") {
    errors.body.push("username property in user must be a string");
  }

  if (errors.body.length) return res.status(400).json({ errors });
  next();
}

/**
 * Validates the request body for the user login route.
 */
export function userLoginValidator(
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
    errors.body.push("user object must be defined");
    return res.status(400).json({ errors });
  }

  const { password, email } = user;

  if (!password) {
    errors.body.push("password property in user can't be empty");
  } else if (typeof password != "string") {
    errors.body.push("password property in user must be a string");
  }

  if (!email) {
    errors.body.push("email property in user can't be empty");
  } else if (typeof email != "string") {
    errors.body.push("email property in user must be a string");
  }

  if (errors.body.length) return res.status(400).json({ errors });
  next();
}

/**
 * Validates the request body for the current-user update route.
 */
export function userUpdateValidator(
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
