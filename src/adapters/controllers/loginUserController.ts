import { Request, Response, NextFunction } from "express";
import { LoginUserUseCase } from "../../core/use-cases";
import { presentUser } from "../presenters";

export function createLoginUserController(loginUserUseCase: LoginUserUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body.user;
      const { user, token } = await loginUserUseCase.execute(email, password);
      res.status(200).json(presentUser(user, token));
    } catch (error) {
      next(error);
    }
  };
}
