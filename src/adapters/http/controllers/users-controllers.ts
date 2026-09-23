import { NextFunction, Request, Response } from "express";
import { LoginUser } from "../../../core/use-cases/users/login-user";
import { RegisterUser } from "../../../core/use-cases/users/register-user";
import { userView } from "../../presenters/user-presenter";
import { respondWithError } from "../http-errors";

/**
 * Builds the controllers for the `/api/users` routes from injected use cases.
 */
export function makeUsersControllers(deps: {
  registerUser: RegisterUser;
  loginUser: LoginUser;
}) {
  return {
    async register(
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      const { email, password, username } = req.body.user;
      try {
        const { user, token } = await deps.registerUser.execute({
          email,
          password,
          username,
        });
        res.status(201).json(userView(user, token));
      } catch (error) {
        respondWithError(error, res, next);
      }
    },

    async login(
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      const { email, password } = req.body.user;
      try {
        const { user, token } = await deps.loginUser.execute({
          email,
          password,
        });
        res.json(userView(user, token));
      } catch (error) {
        respondWithError(error, res, next);
      }
    },
  };
}
