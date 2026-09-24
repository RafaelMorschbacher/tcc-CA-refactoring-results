import * as dotenv from "dotenv";

// Load variables from a local .env file into process.env, if present. In the
// test environment the Jest setup file loads .env.test before this module runs.
dotenv.config();

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET missing in environment.");
}

/** Validated, typed access to the process environment configuration. */
export const env = {
  jwtSecret: process.env.JWT_SECRET,
  port: process.env.PORT ? parseInt(process.env.PORT) : 3000,
  nodeEnv: process.env.NODE_ENV,
};
