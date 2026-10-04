import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { GetCurrentUserUseCase } from '../../core/use-cases/GetCurrentUserUseCase';

export function createGetCurrentUserController(getCurrentUserUseCase: GetCurrentUserUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const username = req.auth?.user?.username;
      const user = await getCurrentUserUseCase.execute(username);

      return res.status(200).json({
        user: {
          email: user.email,
          username: user.username,
          bio: user.bio,
          image: user.image,
          token: req.headers.authorization?.split(' ')[1],
        },
      });
    } catch (error) {
      next(error);
    }
  };
}
