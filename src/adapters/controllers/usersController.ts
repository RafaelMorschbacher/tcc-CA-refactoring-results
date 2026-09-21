import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import { RegisterUser, LoginUser, InvalidCredentialsError, UserNotFoundError } from "../../core/use-cases/UserUseCases";
import { ITokenService } from "../../core/ports/ITokenService";
import { userPresenter } from "../presenters/userPresenter";

export function makeUsersController(
  registerUser: RegisterUser,
  loginUser: LoginUser,
  tokenService: ITokenService
) {
  return {
    async register(req: Request, res: Response, next: NextFunction) {
      const { email, password, username } = req.body.user;
      try {
        const user = await registerUser.execute({ username, email, password });
        const token = tokenService.generate(user);
        return res.status(201).json(userPresenter(user, token));
      } catch (error) {
        return next(error);
      }
    },

    async login(req: Request, res: Response, next: NextFunction) {
      const { email, password } = req.body.user;
      try {
        const user = await loginUser.execute(email, password);
        const token = tokenService.generate(user);
        return res.json(userPresenter(user, token));
      } catch (error) {
        if (error instanceof UserNotFoundError) return res.sendStatus(404);
        if (error instanceof InvalidCredentialsError) return res.sendStatus(403);
        return next(error);
      }
    },
  };
}
