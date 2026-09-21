import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { UpdateUserUseCase } from "../../../core/use-cases/users/updateUser";
import { userPresenter } from "../../presenters/userPresenter";

export function makeUserUpdate(useCase: UpdateUserUseCase) {
  return async function userUpdate(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const username = req.auth?.user?.username;
    const info = req.body.user;
    try {
      const result = await useCase.execute(username, info);
      if (!result) return res.sendStatus(404);
      return res.json(userPresenter(result.user, result.token));
    } catch (error) {
      return next(error);
    }
  };
}
