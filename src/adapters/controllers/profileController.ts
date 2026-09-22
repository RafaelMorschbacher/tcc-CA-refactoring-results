import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import {
  FollowProfile,
  GetProfile,
  UnfollowProfile,
} from "../../core/use-cases/profiles/manageProfiles";
import profileViewer from "../presenters/profileViewer";

/** Builds the profile route handlers from injected use cases. */
export function makeProfileController(deps: {
  getProfile: GetProfile;
  followProfile: FollowProfile;
  unfollowProfile: UnfollowProfile;
}) {
  return {
    async get(req: Request, res: Response, next: NextFunction) {
      const { username } = req.params;
      const currentUsername = req.auth?.user?.username;
      try {
        const { profile, currentUser } = await deps.getProfile.execute(
          username,
          currentUsername
        );
        return res.json({ profile: profileViewer(profile, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async follow(req: Request, res: Response, next: NextFunction) {
      const { username } = req.params;
      const currentUsername = req.auth?.user?.username;
      try {
        const { profile, currentUser } = await deps.followProfile.execute(
          username,
          currentUsername
        );
        return res.json({ profile: profileViewer(profile, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async unfollow(req: Request, res: Response, next: NextFunction) {
      const { username } = req.params;
      const currentUsername = req.auth?.user?.username;
      try {
        const { profile, currentUser } = await deps.unfollowProfile.execute(
          username,
          currentUsername
        );
        return res.json({ profile: profileViewer(profile, currentUser) });
      } catch (error) {
        return next(error);
      }
    },
  };
}
