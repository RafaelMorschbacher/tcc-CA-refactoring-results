import { Request, Response, NextFunction } from "express";
import { GetProfileUseCase, FollowProfileUseCase, UnfollowProfileUseCase } from "../../core/use-cases";
import { presentProfile } from "../presenters";

export function createGetProfileController(getProfileUseCase: GetProfileUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username } = req.params;
      const viewerUsername = (req as any).auth?.user?.username;
      const user = await getProfileUseCase.execute(username);
      const isFollowing = viewerUsername ? user.followedByData.some((u: any) => u.username === viewerUsername) : false;
      res.status(200).json(presentProfile(user, isFollowing));
    } catch (error) {
      next(error);
    }
  };
}

export function createFollowProfileController(
  followProfileUseCase: FollowProfileUseCase,
  getProfileUseCase: GetProfileUseCase
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const followerUsername = (req as any).auth?.user?.username;
      if (!followerUsername) return res.status(401).json({ errors: { body: ["Not authenticated"] } });

      const { username } = req.params;
      await followProfileUseCase.execute(followerUsername, username);
      const user = await getProfileUseCase.execute(username);
      res.status(200).json(presentProfile(user, true));
    } catch (error) {
      next(error);
    }
  };
}

export function createUnfollowProfileController(
  unfollowProfileUseCase: UnfollowProfileUseCase,
  getProfileUseCase: GetProfileUseCase
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const followerUsername = (req as any).auth?.user?.username;
      if (!followerUsername) return res.status(401).json({ errors: { body: ["Not authenticated"] } });

      const { username } = req.params;
      await unfollowProfileUseCase.execute(followerUsername, username);
      const user = await getProfileUseCase.execute(username);
      res.status(200).json(presentProfile(user, false));
    } catch (error) {
      next(error);
    }
  };
}
