import { Request, Response, NextFunction } from "express";
import { UpdateUserUseCase } from "../../core/use-cases";
import { presentUser } from "../presenters";

export function createUpdateUserController(updateUserUseCase: UpdateUserUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const username = (req as any).auth?.user?.username;
      if (!username) return res.status(401).json({ errors: { body: ["Not authenticated"] } });

      const user = await updateUserUseCase.execute(username, req.body.user);
      const token = (req as any).headers.authorization?.split(" ")[1] || "";
      res.status(200).json(presentUser(user, token));
    } catch (error) {
      next(error);
    }
  };
}
