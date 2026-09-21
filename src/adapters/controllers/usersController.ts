import type { NextFunction, Request, Response } from "express";
import type { createLoginUserUseCase } from "../../core/use-cases/users/loginUser";
import type { createRegisterUserUseCase } from "../../core/use-cases/users/registerUser";
import { presentUser } from "../presenters/userPresenter";

type LoginUseCase = ReturnType<typeof createLoginUserUseCase>;
type RegisterUseCase = ReturnType<typeof createRegisterUserUseCase>;

export function makeUsersLogin(loginUser: LoginUseCase) {
  return async function usersLogin(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { email, password } = req.body.user;
    try {
      const result = await loginUser(email, password);
      if (result.status === "not_found") return res.sendStatus(404);
      if (result.status === "wrong_password") return res.sendStatus(403);
      return res.json(presentUser(result.user, result.token));
    } catch (error) {
      return next(error);
    }
  };
}

export function makeUsersRegister(registerUser: RegisterUseCase) {
  return async function usersRegister(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { email, password, username } = req.body.user;
    try {
      const { user, token } = await registerUser(username, email, password);
      return res.status(201).json(presentUser(user, token));
    } catch (error) {
      return next(error);
    }
  };
}
