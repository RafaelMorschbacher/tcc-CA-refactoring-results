import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { GetUserUseCase } from "../../../core/use-cases/users/getUser";
import { userPresenter } from "../../presenters/userPresenter";

export function makeUserGet(useCase: GetUserUseCase) {
  return async function userGet(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const username = req.auth?.user?.username;
    try {
      const result = await useCase.execute(username);
      if (!result) return res.sendStatus(404);
      return res.json(userPresenter(result.user, result.token));
    } catch (error) {
      return next(error);
    }
  };
}
