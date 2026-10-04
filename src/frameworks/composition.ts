import dotenv from "dotenv";
import { PrismaUserRepository } from "../adapters/repositories/PrismaUserRepository";
import { PrismaArticleRepository } from "../adapters/repositories/PrismaArticleRepository";
import { PrismaCommentRepository } from "../adapters/repositories/PrismaCommentRepository";
import { PrismaProfileRepository } from "../adapters/repositories/PrismaProfileRepository";
import { PrismaTagRepository } from "../adapters/repositories/PrismaTagRepository";
import { BcryptPasswordHasher } from "../adapters/auth/BcryptPasswordHasher";
import { JWTTokenIssuer } from "../adapters/auth/JWTTokenIssuer";

dotenv.config();

// Initialize repositories
export const userRepository = new PrismaUserRepository();
export const articleRepository = new PrismaArticleRepository();
export const commentRepository = new PrismaCommentRepository();
export const profileRepository = new PrismaProfileRepository();
export const tagRepository = new PrismaTagRepository();

// Initialize services
export const passwordHasher = new BcryptPasswordHasher();
export const tokenIssuer = new JWTTokenIssuer(process.env.JWT_SECRET || "");
