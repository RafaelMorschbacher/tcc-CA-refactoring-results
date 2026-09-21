import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import { GetCurrentUser, UpdateUser } from "../../core/use-cases/UserUseCases";
import { ITokenService } from "../../core/ports/ITokenService";
import { userPresenter } from "../presenters/userPresenter";

export function makeUserController(
  getCurrentUser: GetCurrentUser,
  updateUser: UpdateUser,
  tokenService: ITokenService
) {
  return {
    async get(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const user = await getCurrentUser.execute(username);
        if (!user) return res.sendStatus(404);
        const token = tokenService.generate(user);
        return res.json(userPresenter(user, token));
      } catch (error) {
        return next(error);
      }
    },

    async update(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      const info = req.body.user;
      try {
        const user = await updateUser.execute(username, info);
        if (!user) return res.sendStatus(404);
        const token = tokenService.generate(user);
        return res.json(userPresenter(user, token));
      } catch (error) {
        return next(error);
      }
    },
  };
}
