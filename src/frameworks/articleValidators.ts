import { NextFunction, Request, Response } from "express";

interface ValidationError {
  body?: Array<string>;
  query?: Array<string>;
}

export function articlesCreateValidator(req: Request, res: Response, next: NextFunction) {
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

  const requiredChecks = { title, description, body };
  for (const [variable, content] of Object.entries(requiredChecks)) {
    if (typeof content != "string" || content.length == 0) {
      errors.body.push(`${variable} field must be a non-empty string`);
    }
  }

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

export function articlesUpdateValidator(req: Request, res: Response, next: NextFunction) {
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

  if (title !== undefined && (typeof title !== "string" || title.length === 0)) {
    errors.body.push("title field must be a non-empty string");
  }

  if (description !== undefined && (typeof description !== "string" || description.length === 0)) {
    errors.body.push("description field must be a non-empty string");
  }

  if (body !== undefined && (typeof body !== "string" || body.length === 0)) {
    errors.body.push("body field must be a non-empty string");
  }

  if (errors.body.length) return res.status(400).json({ errors });
  next();
}

export function articlesListValidator(req: Request, res: Response, next: NextFunction) {
  const errors: ValidationError = {};
  errors.query = [];

  const { limit, offset } = req.query;

  if (limit !== undefined) {
    const limitNum = parseInt(limit as string);
    if (isNaN(limitNum) || limitNum < 0) {
      errors.query!.push("limit must be a positive number");
    }
  }

  if (offset !== undefined) {
    const offsetNum = parseInt(offset as string);
    if (isNaN(offsetNum) || offsetNum < 0) {
      errors.query!.push("offset must be a positive number");
    }
  }

  if (errors.query!.length) return res.status(400).json({ errors });
  next();
}

export function articlesFeedValidator(req: Request, res: Response, next: NextFunction) {
  const errors: ValidationError = {};
  errors.query = [];

  const { limit, offset } = req.query;

  if (limit !== undefined) {
    const limitNum = parseInt(limit as string);
    if (isNaN(limitNum) || limitNum < 0) {
      errors.query!.push("limit must be a positive number");
    }
  }

  if (offset !== undefined) {
    const offsetNum = parseInt(offset as string);
    if (isNaN(offsetNum) || offsetNum < 0) {
      errors.query!.push("offset must be a positive number");
    }
  }

  if (errors.query!.length) return res.status(400).json({ errors });
  next();
}
