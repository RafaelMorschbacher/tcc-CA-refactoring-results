import type { NextFunction, Request, Response } from "express";
import type { LoginUserUseCase } from "../../../core/use-cases/users/loginUser";
import { userPresenter } from "../../presenters/userPresenter";

export function makeUsersLogin(useCase: LoginUserUseCase) {
  return async function usersLogin(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { email, password } = req.body.user;
    try {
      const result = await useCase.execute(email, password);
      if (result === "not_found") return res.sendStatus(404);
      if (result === "wrong_password") return res.sendStatus(403);
      return res.json(userPresenter(result.user, result.token));
    } catch (error) {
      return next(error);
    }
  };
}
