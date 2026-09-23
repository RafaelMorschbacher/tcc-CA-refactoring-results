/**
 * Application-level domain errors.
 *
 * Use cases throw these to signal expected, non-exceptional outcomes (missing
 * resources, authorization failures). The interface adapters translate them
 * into transport-specific responses (e.g. HTTP status codes). Keeping them in
 * the core lets use cases stay ignorant of any delivery mechanism.
 */
export class DomainError extends Error {
  constructor(message?: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** The authenticated principal could not be resolved to a known user. */
export class UnauthorizedError extends DomainError {}

/** The requested resource does not exist. */
export class NotFoundError extends DomainError {}

/** The authenticated user is not allowed to perform the operation. */
export class ForbiddenError extends DomainError {}

/** An invariant that should hold at runtime was violated unexpectedly. */
export class InternalError extends DomainError {}
