import { Request, Response, NextFunction } from "express";
import { GetCurrentUserUseCase } from "../../core/use-cases";
import { presentUser } from "../presenters";

export function createGetCurrentUserController(getCurrentUserUseCase: GetCurrentUserUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const username = (req as any).auth?.user?.username;
      if (!username) return res.status(401).json({ errors: { body: ["Not authenticated"] } });

      const user = await getCurrentUserUseCase.execute(username);
      const token = (req as any).auth;

      // Recreate the token from auth data for the response
      // In a real scenario, we should use the tokenService to generate a new token
      res.status(200).json(presentUser(user, (req as any).headers.authorization?.split(" ")[1] || ""));
    } catch (error) {
      next(error);
    }
  };
}
