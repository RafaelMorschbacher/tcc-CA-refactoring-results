export interface SlugGenerator {
  generate(title: string): string;
}

export type { UserRepository } from "./UserRepository";
export type { ArticleRepository } from "./ArticleRepository";
export type { CommentRepository } from "./CommentRepository";
export type { TagRepository } from "./TagRepository";
export type { PasswordHasher } from "./PasswordHasher";
export type { TokenService } from "./TokenService";
