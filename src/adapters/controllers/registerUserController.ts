import { NextFunction, Request, Response } from 'express';
import { RegisterUserUseCase } from '../../core/use-cases/RegisterUserUseCase';

export function createRegisterUserController(registerUserUseCase: RegisterUserUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, username } = req.body.user;
      const { user, token } = await registerUserUseCase.execute(email, username, password);

      return res.status(201).json({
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
