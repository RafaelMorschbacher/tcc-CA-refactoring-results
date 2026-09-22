import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import {
  GetCurrentUser,
  UpdateUser,
} from "../../core/use-cases/user/manageCurrentUser";
import userViewer from "../presenters/userViewer";

/** Builds the current-user route handlers from injected use cases. */
export function makeUserController(deps: {
  getCurrentUser: GetCurrentUser;
  updateUser: UpdateUser;
}) {
  return {
    async get(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const { user, token } = await deps.getCurrentUser.execute(username);
        return res.json(userViewer(user, token));
      } catch (error) {
        return next(error);
      }
    },

    async update(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const { user, token } = await deps.updateUser.execute(
          username,
          req.body.user
        );
        return res.json(userViewer(user, token));
      } catch (error) {
        return next(error);
      }
    },
  };
}
