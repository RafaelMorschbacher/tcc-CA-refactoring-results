import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import GetCurrentUser from "../../../core/use-cases/user/GetCurrentUser";
import UpdateUser from "../../../core/use-cases/user/UpdateUser";
import userView from "../presenters/userView";

export interface UserControllerDeps {
  getCurrentUser: GetCurrentUser;
  updateUser: UpdateUser;
}

/** HTTP controller for the authenticated `/api/user` endpoints. */
export default function makeUserController(deps: UserControllerDeps) {
  return {
    async get(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const { user, token } = await deps.getCurrentUser.execute(username);
        return res.json(userView(user, token));
      } catch (error) {
        return next(error);
      }
    },

    async update(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      const info = req.body.user;
      try {
        const { user, token } = await deps.updateUser.execute(username, info);
        return res.json(userView(user, token));
      } catch (error) {
        return next(error);
      }
    },
  };
}
