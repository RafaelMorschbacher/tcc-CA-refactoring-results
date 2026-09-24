/**
 * Application-level error taxonomy.
 *
 * Use cases signal failures by throwing these framework-agnostic errors. An
 * interface adapter (the HTTP error-handling middleware) is responsible for
 * translating them into transport-specific responses (HTTP status codes),
 * keeping the core free of any knowledge about the delivery mechanism.
 */
export class DomainError extends Error {
  constructor(message?: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** The action requires an authenticated user that could not be resolved. */
export class UnauthorizedError extends DomainError {}

/** The authenticated user is not allowed to perform the action. */
export class ForbiddenError extends DomainError {}

/** The requested resource does not exist. */
export class NotFoundError extends DomainError {}

/** An invariant that should never be violated was violated. */
export class InternalError extends DomainError {}
