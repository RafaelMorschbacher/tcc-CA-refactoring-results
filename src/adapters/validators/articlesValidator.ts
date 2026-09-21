import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { ValidationError } from "./validationError";

export async function articlesCreateValidator(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const errors: ValidationError = { body: [] };
  if (!req.body) {
    errors.body!.push("can't be empty");
    return res.status(400).json({ errors });
  }
  if (!req.body.article && typeof req.body.article !== "object") {
    errors.body!.push("article must be an object inside body");
    return res.status(400).json({ errors });
  }
  const { title, description, body, tagList } = req.body.article;
  const required: Record<string, unknown> = { title, description, body };
  for (const [variable, content] of Object.entries(required)) {
    if (typeof content !== "string" || content.length === 0)
      errors.body!.push(`${variable} field must be a non-empty string`);
  }
  if (tagList && !Array.isArray(tagList))
    errors.body!.push("tagList must be an array of non-empty strings");
  else if (tagList) {
    const bad = tagList.some(
      (t: unknown) => typeof t !== "string" || (t as string).length === 0
    );
    if (bad) errors.body!.push("tagList must be an array of non-empty strings");
  }
  if (errors.body!.length) return res.status(400).json({ errors });
  next();
}

export async function articlesUpdateValidator(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const errors: ValidationError = { body: [] };
  if (!req.body) {
    errors.body!.push("can't be empty");
    return res.status(400).json({ errors });
  }
  if (!req.body.article && typeof req.body.article !== "object") {
    errors.body!.push("article must be an object inside body");
    return res.status(400).json({ errors });
  }
  const { title, description, body } = req.body.article;
  if (title && typeof title !== "string") errors.body!.push("title must be a string");
  if (description && typeof description !== "string")
    errors.body!.push("description must be a string");
  if (body && typeof body !== "string") errors.body!.push("body must be a string");
  if (errors.body!.length) return res.status(400).json({ errors });
  next();
}

export async function articlesListValidator(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { tag, author, favorited, limit, offset } = req.query;
  const errors: ValidationError = { query: [] };
  if (author && typeof author !== "string") errors.query!.push("author must be a string");
  if (tag && typeof tag !== "string") errors.query!.push("tag must be a string");
  if (favorited && typeof favorited !== "string")
    errors.query!.push("favorited must be a string");
  if (limit && typeof limit !== "string") errors.query!.push("limit must be a string");
  if (limit && typeof limit === "string" && isNaN(parseInt(limit)))
    errors.query!.push("limit is not a valid number");
  if (offset && typeof offset !== "string") errors.query!.push("offset must be a string");
  if (offset && typeof offset === "string" && isNaN(parseInt(offset)))
    errors.query!.push("offset is not a valid number");
  if (errors.query!.length > 0) return res.status(400).json({ errors });
  return next();
}

export async function articlesFeedValidator(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { limit, offset } = req.query;
  const errors: ValidationError = { query: [] };
  if (limit && typeof limit !== "string") errors.query!.push("limit must be a string");
  if (limit && typeof limit === "string" && isNaN(parseInt(limit)))
    errors.query!.push("limit is not a valid number");
  if (offset && typeof offset !== "string") errors.query!.push("offset must be a string");
  if (offset && typeof offset === "string" && isNaN(parseInt(offset)))
    errors.query!.push("offset is not a valid number");
  if (errors.query!.length > 0) return res.status(400).json({ errors });
  return next();
}
