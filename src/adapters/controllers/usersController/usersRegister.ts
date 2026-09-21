import type { NextFunction, Request, Response } from "express";
import type { RegisterUserUseCase } from "../../../core/use-cases/users/registerUser";
import { userPresenter } from "../../presenters/userPresenter";

export function makeUsersRegister(useCase: RegisterUserUseCase) {
  return async function usersRegister(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { email, password, username } = req.body.user;
    try {
      const { user, token } = await useCase.execute(username, email, password);
      return res.status(201).json(userPresenter(user, token));
    } catch (error) {
      return next(error);
    }
  };
}
