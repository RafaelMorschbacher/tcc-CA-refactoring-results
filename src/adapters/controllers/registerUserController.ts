import { Request, Response, NextFunction } from "express";
import { RegisterUserUseCase } from "../../core/use-cases";
import { presentUser } from "../presenters";

export function createRegisterUserController(registerUserUseCase: RegisterUserUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, username } = req.body.user;
      const { user, token } = await registerUserUseCase.execute(username, email, password);
      res.status(201).json(presentUser(user, token));
    } catch (error) {
      next(error);
    }
  };
}
