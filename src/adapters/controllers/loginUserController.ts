import { NextFunction, Request, Response } from 'express';
import { LoginUserUseCase } from '../../core/use-cases/LoginUserUseCase';

export function createLoginUserController(loginUserUseCase: LoginUserUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body.user;
      const { user, token } = await loginUserUseCase.execute(email, password);

      return res.status(200).json({
        user: {
          email: user.email,
          token,
          username: user.username,
          bio: user.bio,
          image: user.image,
        },
      });
    } catch (error) {
      next(error);
    }
  };
}
