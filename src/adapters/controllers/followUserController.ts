import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { FollowUserUseCase } from '../../core/use-cases/FollowUserUseCase';

export function createFollowUserController(followUserUseCase: FollowUserUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username } = req.params;
      const followerUsername = req.auth?.user?.username;

      const profile = await followUserUseCase.execute(followerUsername, username);

      return res.status(201).json({ profile });
    } catch (error) {
      next(error);
    }
  };
}
