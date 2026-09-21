import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { FollowProfileUseCase } from "../../../core/use-cases/profiles/followProfile";
import { profilePresenter } from "../../presenters/profilePresenter";

export function makeFollowProfile(useCase: FollowProfileUseCase) {
  return async function followProfile(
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
