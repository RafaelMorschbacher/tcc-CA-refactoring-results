import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { createGetCurrentUserUseCase } from "../../core/use-cases/users/getCurrentUser";
import type { createUpdateUserUseCase } from "../../core/use-cases/users/updateUser";
import { presentUser } from "../presenters/userPresenter";

type GetCurrentUserUseCase = ReturnType<typeof createGetCurrentUserUseCase>;
type UpdateUserUseCase = ReturnType<typeof createUpdateUserUseCase>;

export function makeUserGet(getCurrentUser: GetCurrentUserUseCase) {
  return async function userGet(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const username = req.auth?.user?.username;
    try {
      const result = await getCurrentUser(username);
      if (result.status === "not_found") return res.sendStatus(404);
      return res.json(presentUser(result.user, result.token));
    } catch (error) {
      return next(error);
    }
  };
}

export function makeUserUpdate(updateUser: UpdateUserUseCase) {
  return async function userUpdate(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const username = req.auth?.user?.username;
    const info = req.body.user;
    try {
      const result = await updateUser(username, info);
      if (result.status === "not_found") return res.sendStatus(404);
      return res.json(presentUser(result.user, result.token));
    } catch (error) {
      return next(error);
    }
  };
}
