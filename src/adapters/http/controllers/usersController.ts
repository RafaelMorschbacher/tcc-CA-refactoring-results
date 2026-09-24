import { NextFunction, Request, Response } from "express";
import LoginUser from "../../../core/use-cases/user/LoginUser";
import RegisterUser from "../../../core/use-cases/user/RegisterUser";
import userView from "../presenters/userView";

export interface UsersControllerDeps {
  registerUser: RegisterUser;
  loginUser: LoginUser;
}

/** HTTP controller for the public `/api/users` endpoints. */
export default function makeUsersController(deps: UsersControllerDeps) {
  return {
    async register(req: Request, res: Response, next: NextFunction) {
      const { email, password, username } = req.body.user;
      try {
        const { user, token } = await deps.registerUser.execute({
          username,
          email,
          password,
        });
        return res.status(201).json(userView(user, token));
      } catch (error) {
        return next(error);
      }
    },

    async login(req: Request, res: Response, next: NextFunction) {
      const { email, password } = req.body.user;
      try {
        const { user, token } = await deps.loginUser.execute({
          email,
          password,
        });
        return res.json(userView(user, token));
      } catch (error) {
        return next(error);
      }
    },
  };
}
