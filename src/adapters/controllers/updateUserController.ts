import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { UpdateUserUseCase } from '../../core/use-cases/UpdateUserUseCase';

export function createUpdateUserController(updateUserUseCase: UpdateUserUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const username = req.auth?.user?.username;
      const { email, bio, image } = req.body.user;

      const user = await updateUserUseCase.execute(username, { email, bio, image });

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
