import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import { FollowProfile } from "../../../core/use-cases/profiles/follow-profile";
import { GetProfile } from "../../../core/use-cases/profiles/get-profile";
import { UnfollowProfile } from "../../../core/use-cases/profiles/unfollow-profile";
import { profileView } from "../../presenters/profile-presenter";
import { respondWithError } from "../http-errors";

/**
 * Builds the controllers for the `/api/profiles` routes from injected use cases.
 */
export function makeProfileControllers(deps: {
  getProfile: GetProfile;
  followProfile: FollowProfile;
  unfollowProfile: UnfollowProfile;
}) {
  return {
    async get(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const { profile, viewer } = await deps.getProfile.execute(
          req.params.username,
          req.auth?.user?.username
        );
        res.json({ profile: profileView(profile, viewer) });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },

    async follow(
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      try {
        const { profile, viewer } = await deps.followProfile.execute(
          req.auth?.user?.username,
          req.params.username
        );
        res.json({ profile: profileView(profile, viewer) });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },

    async unfollow(
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      try {
        const { profile, viewer } = await deps.unfollowProfile.execute(
          req.auth?.user?.username,
          req.params.username
        );
        res.json({ profile: profileView(profile, viewer) });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },
  };
}
