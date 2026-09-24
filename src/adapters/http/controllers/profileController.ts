import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import FollowProfile from "../../../core/use-cases/profile/FollowProfile";
import GetProfile from "../../../core/use-cases/profile/GetProfile";
import UnfollowProfile from "../../../core/use-cases/profile/UnfollowProfile";
import profileView from "../presenters/profileView";

export interface ProfileControllerDeps {
  getProfile: GetProfile;
  followProfile: FollowProfile;
  unfollowProfile: UnfollowProfile;
}

/** HTTP controller for the `/api/profiles` endpoints. */
export default function makeProfileController(deps: ProfileControllerDeps) {
  return {
    async get(req: Request, res: Response, next: NextFunction) {
      const { username } = req.params;
      const currentUsername = req.auth?.user?.username;
      try {
        const { profile, currentUser } = await deps.getProfile.execute(
          username,
          currentUsername
        );
        return res.json({
          profile: profileView(profile, currentUser ?? undefined),
        });
      } catch (error) {
        return next(error);
      }
    },

    async follow(req: Request, res: Response, next: NextFunction) {
      const username = req.params.username;
      const currentUsername = req.auth?.user?.username;
      try {
        const { profile, currentUser } = await deps.followProfile.execute(
          username,
          currentUsername
        );
        return res.json({ profile: profileView(profile, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async unfollow(req: Request, res: Response, next: NextFunction) {
      const username = req.params.username;
      const currentUsername = req.auth?.user?.username;
      try {
        const { profile, currentUser } = await deps.unfollowProfile.execute(
          username,
          currentUsername
        );
        return res.json({ profile: profileView(profile, currentUser) });
      } catch (error) {
        return next(error);
      }
    },
  };
}
