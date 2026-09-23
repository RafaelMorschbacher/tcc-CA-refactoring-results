import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import { GetCurrentUser } from "../../../core/use-cases/user/get-current-user";
import { UpdateUser } from "../../../core/use-cases/user/update-user";
import { userView } from "../../presenters/user-presenter";
import { respondWithError } from "../http-errors";

/**
 * Builds the controllers for the `/api/user` routes from injected use cases.
 */
export function makeUserControllers(deps: {
  getCurrentUser: GetCurrentUser;
  updateUser: UpdateUser;
}) {
  return {
    async get(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const { user, token } = await deps.getCurrentUser.execute(
          req.auth?.user?.username
        );
        res.json(userView(user, token));
      } catch (error) {
        respondWithError(error, res, next);
      }
    },

    async update(
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      try {
        const { user, token } = await deps.updateUser.execute(
          req.auth?.user?.username,
          req.body.user
        );
        res.json(userView(user, token));
      } catch (error) {
        respondWithError(error, res, next);
      }
    },
  };
}
