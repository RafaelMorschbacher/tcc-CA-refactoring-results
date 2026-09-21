import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import { GetProfile, FollowUser, UnfollowUser } from "../../core/use-cases/ProfileUseCases";
import { GetCurrentUser } from "../../core/use-cases/UserUseCases";
import { profilePresenter } from "../presenters/profilePresenter";

export function makeProfilesController(
  getProfile: GetProfile,
  followUser: FollowUser,
  unfollowUser: UnfollowUser,
  getCurrentUser: GetCurrentUser
) {
  return {
    async get(req: Request, res: Response, next: NextFunction) {
      const { username } = req.params;
      const currentUsername = req.auth?.user?.username;
      try {
        const profile = await getProfile.execute(username);
        if (!profile) return res.sendStatus(404);
        const currentUser = currentUsername
          ? await getCurrentUser.execute(currentUsername)
          : null;
        return res.json({ profile: profilePresenter(profile, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async follow(req: Request, res: Response, next: NextFunction) {
      const { username } = req.params;
      const currentUsername = req.auth?.user?.username;
      try {
        const currentUser = await getCurrentUser.execute(currentUsername);
        if (!currentUser) return res.sendStatus(401);
        const profile = await followUser.execute(currentUsername, username);
        return res.json({ profile: profilePresenter(profile, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async unfollow(req: Request, res: Response, next: NextFunction) {
      const { username } = req.params;
      const currentUsername = req.auth?.user?.username;
      try {
        const currentUser = await getCurrentUser.execute(currentUsername);
        if (!currentUser) return res.sendStatus(401);
        const profile = await unfollowUser.execute(currentUsername, username);
        return res.json({ profile: profilePresenter(profile, currentUser) });
      } catch (error) {
        return next(error);
      }
    },
  };
}
