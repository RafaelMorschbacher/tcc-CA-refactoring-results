import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { UnfollowProfileUseCase } from "../../../core/use-cases/profiles/unfollowProfile";
import { profilePresenter } from "../../presenters/profilePresenter";

export function makeUnfollowProfile(useCase: UnfollowProfileUseCase) {
  return async function unfollowProfile(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const targetUsername = req.params.username;
    const currentUsername = req.auth?.user?.username;
    try {
      const result = await useCase.execute(currentUsername, targetUsername);
      if (!result) return res.sendStatus(401);
      return res.json({
        profile: profilePresenter(result.profile, result.currentUser),
      });
    } catch (error) {
      return next(error);
    }
  };
}
