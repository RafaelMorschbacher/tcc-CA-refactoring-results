import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import { ValidationError } from "./validation-error";

/**
 * Validates the request body for the article creation route.
 */
export function articlesCreateValidator(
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

  if (!req.body.article && typeof req.body.article != "object") {
    errors.body.push("article must be an object inside body");
    return res.status(400).json({ errors });
  }

  const { title, description, body, tagList } = req.body.article;

  // Checks if title description and body are present and non-empty strings.
  const requiredChecks = { title, description, body };
  for (const [variable, content] of Object.entries(requiredChecks)) {
    if (typeof content != "string" || content.length == 0) {
      errors.body.push(`${variable} field must be a non-empty string`);
    }
  }

  // Checks if tagList is an array of strings in case it is not undefined.
  if (tagList && !Array.isArray(tagList))
    errors.body.push("tagList must be an array of non-empty strings");
  else if (tagList) {
    let foundError = false;
    for (const tag of tagList) {
      if (typeof tag != "string" || tag.length == 0) {
        foundError = true;
      }
    }
    if (foundError)
      errors.body.push("tagList must be an array of non-empty strings");
  }

  if (errors.body.length) return res.status(400).json({ errors });
  next();
}

/**
 * Validates the request body for the article update route.
 */
export function articlesUpdateValidator(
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

  if (!req.body.article && typeof req.body.article != "object") {
    errors.body.push("article must be an object inside body");
    return res.status(400).json({ errors });
  }

  const { title, description, body } = req.body.article;

  if (title && typeof title != "string")
    errors.body.push("title must be a string");

  if (description && typeof description != "string")
    errors.body.push("description must be a string");

  if (body && typeof body != "string")
    errors.body.push("body must be a string");

  if (errors.body.length) return res.status(400).json({ errors });

  next();
}

/**
 * Validates the query string for the article listing route.
 */
export function articlesListValidator(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { tag, author, favorited, limit, offset } = req.query;
  const errors: ValidationError = {};
  errors.query = [];

  if (author && typeof author != "string")
    errors.query.push("author must be a string");

  if (tag && typeof tag != "string") errors.query.push("tag must be a string");

  if (favorited && typeof favorited != "string")
    errors.query.push("favorited must be a string");

  if (limit && typeof limit != "string")
    errors.query.push("limit must be a string");
  if (limit && typeof limit == "string") {
    const limitValue = parseInt(limit);
    if (isNaN(limitValue)) errors.query.push("limit is not a valid number");
  }

  if (offset && typeof offset != "string")
    errors.query.push("offset must be a string");
  if (offset && typeof offset == "string") {
    const offsetValue = parseInt(offset);
    if (isNaN(offsetValue)) errors.query.push("offset is not a valid number");
  }

  if (errors.query.length > 0) return res.status(400).json({ errors });
  return next();
}

/**
 * Validates the query string for the article feed route.
 */
export function articlesFeedValidator(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { limit, offset } = req.query;
  const errors: ValidationError = {};
  errors.query = [];

  if (limit && typeof limit != "string")
    errors.query.push("limit must be a string");
  if (limit && typeof limit == "string") {
    const limitValue = parseInt(limit);
    if (isNaN(limitValue)) errors.query.push("limit is not a valid number");
  }

  if (offset && typeof offset != "string")
    errors.query.push("offset must be a string");
  if (offset && typeof offset == "string") {
    const offsetValue = parseInt(offset);
    if (isNaN(offsetValue)) errors.query.push("offset is not a valid number");
  }

  if (errors.query.length > 0) return res.status(400).json({ errors });
  return next();
}
