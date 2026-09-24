/**
 * Minimal structural logging interface consumed by interface adapters.
 *
 * This is intentionally NOT a core port: logging is a cross-cutting, in-process
 * utility rather than an external service the domain depends on. Adapters that
 * need to log accept this narrow interface, and the composition root injects a
 * concrete logger (e.g. the winston instance in Frameworks & Drivers). Defining
 * it here — rather than importing winston — keeps the adapter layer free of any
 * dependency on a concrete framework.
 */
export interface Logger {
  debug(message: string): void;
  error(message: string): void;
}
