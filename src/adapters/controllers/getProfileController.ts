import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { GetProfileUseCase } from '../../core/use-cases/GetProfileUseCase';

export function createGetProfileController(getProfileUseCase: GetProfileUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username } = req.params;
      const currentUsername = req.auth?.user?.username;

      const profile = await getProfileUseCase.execute(username, currentUsername);

      return res.status(200).json({ profile });
    } catch (error) {
      next(error);
    }
  };
}
