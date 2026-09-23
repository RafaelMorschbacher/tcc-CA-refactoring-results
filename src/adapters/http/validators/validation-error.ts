/**
 * Shape of the validation-error payload returned by the request validators.
 */
export interface ValidationError {
  body?: Array<string>;
  query?: Array<string>;
}
