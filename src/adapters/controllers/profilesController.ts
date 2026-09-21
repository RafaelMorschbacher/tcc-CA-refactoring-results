import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { createGetProfileUseCase } from "../../core/use-cases/profiles/getProfile";
import type { createFollowProfileUseCase } from "../../core/use-cases/profiles/followProfile";
import type { createUnfollowProfileUseCase } from "../../core/use-cases/profiles/unfollowProfile";
import { presentProfile } from "../presenters/profilePresenter";

type GetProfileUseCase = ReturnType<typeof createGetProfileUseCase>;
type FollowProfileUseCase = ReturnType<typeof createFollowProfileUseCase>;
type UnfollowProfileUseCase = ReturnType<typeof createUnfollowProfileUseCase>;

export function makeGetProfile(getProfile: GetProfileUseCase) {
  return async function getProfileHandler(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { username } = req.params;
    const currentUsername = req.auth?.user?.username;
    try {
      const result = await getProfile(username, currentUsername);
      if (result.status === "not_found") return res.sendStatus(404);
      return res.json({
        profile: presentProfile(result.profile, currentUsername),
      });
    } catch (error) {
      return next(error);
    }
  };
}

export function makeFollowProfile(followProfile: FollowProfileUseCase) {
  return async function followProfileHandler(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { username } = req.params;
    const currentUsername = req.auth?.user?.username;
    try {
      const result = await followProfile(currentUsername, username);
      if (result.status === "not_found") return res.sendStatus(401);
      return res.json({
        profile: presentProfile(result.profile, currentUsername),
      });
    } catch (error) {
      return next(error);
    }
  };
}

export function makeUnfollowProfile(unfollowProfile: UnfollowProfileUseCase) {
  return async function unfollowProfileHandler(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { username } = req.params;
    const currentUsername = req.auth?.user?.username;
    try {
      const result = await unfollowProfile(currentUsername, username);
      if (result.status === "not_found") return res.sendStatus(401);
      return res.json({
        profile: presentProfile(result.profile, currentUsername),
      });
    } catch (error) {
      return next(error);
    }
  };
}
