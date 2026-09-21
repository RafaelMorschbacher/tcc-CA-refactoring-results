import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { GetProfileUseCase } from "../../../core/use-cases/profiles/getProfile";
import { profilePresenter } from "../../presenters/profilePresenter";

export function makeGetProfile(useCase: GetProfileUseCase) {
  return async function getProfile(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { username } = req.params;
    const currentUsername = req.auth?.user?.username;
    try {
      const result = await useCase.execute(username, currentUsername);
      if (!result) return res.sendStatus(404);
      return res.json({
        profile: profilePresenter(result.profile, result.currentUser),
      });
    } catch (error) {
      return next(error);
    }
  };
}
