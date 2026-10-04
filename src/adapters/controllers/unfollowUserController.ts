import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { UnfollowUserUseCase } from '../../core/use-cases/UnfollowUserUseCase';

export function createUnfollowUserController(unfollowUserUseCase: UnfollowUserUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username } = req.params;
      const followerUsername = req.auth?.user?.username;

      const profile = await unfollowUserUseCase.execute(followerUsername, username);

      return res.status(201).json({ profile });
    } catch (error) {
      next(error);
    }
  };
}
