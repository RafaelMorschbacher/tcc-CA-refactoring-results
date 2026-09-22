/**
 * Domain errors raised by use cases. They are delivery-agnostic: outer layers
 * decide how to translate them (e.g. into HTTP status codes). This keeps the
 * application logic free of any knowledge about the web framework.
 */
export class DomainError extends Error {}

/** The requested resource does not exist. */
export class NotFoundError extends DomainError {}

/** The caller is not authenticated. */
export class UnauthorizedError extends DomainError {}

/** The caller is authenticated but not allowed to perform the action. */
export class ForbiddenError extends DomainError {}
