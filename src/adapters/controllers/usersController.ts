import { NextFunction, Request, Response } from "express";
import { LoginUser, RegisterUser } from "../../core/use-cases/users/authenticate";
import userViewer from "../presenters/userViewer";

/** Builds the users (register/login) route handlers from injected use cases. */
export function makeUsersController(deps: {
  registerUser: RegisterUser;
  loginUser: LoginUser;
}) {
  return {
    async register(req: Request, res: Response, next: NextFunction) {
      const { email, password, username } = req.body.user;
      try {
        const { user, token } = await deps.registerUser.execute({
          email,
          password,
          username,
        });
        return res.status(201).json(userViewer(user, token));
      } catch (error) {
        return next(error);
      }
    },

    async login(req: Request, res: Response, next: NextFunction) {
      const { email, password } = req.body.user;
      try {
        const { user, token } = await deps.loginUser.execute({ email, password });
        return res.json(userViewer(user, token));
      } catch (error) {
        return next(error);
      }
    },
  };
}
