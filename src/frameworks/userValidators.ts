import { NextFunction, Request, Response } from "express";

interface ValidationError {
  body?: Array<string>;
  query?: Array<string>;
}

export function userLoginValidator(req: Request, res: Response, next: NextFunction) {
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

export function userRegisterValidator(req: Request, res: Response, next: NextFunction) {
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

  if (!username) {
    errors.body.push("username property in user can't be empty");
  } else if (typeof username != "string") {
    errors.body.push("username property in user must be a string");
  }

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

export function userUpdateValidator(req: Request, res: Response, next: NextFunction) {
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

  const { email, bio, image } = user;

  if (email !== undefined && typeof email !== "string") {
    errors.body.push("email property in user must be a string");
  }

  if (bio !== undefined && typeof bio !== "string" && bio !== null) {
    errors.body.push("bio property in user must be a string or null");
  }

  if (image !== undefined && typeof image !== "string" && image !== null) {
    errors.body.push("image property in user must be a string or null");
  }

  if (errors.body.length) return res.status(400).json({ errors });
  next();
}
