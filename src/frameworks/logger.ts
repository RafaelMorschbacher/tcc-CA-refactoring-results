import winston from "winston";

/**
 * Concrete winston logger (Frameworks & Drivers layer). Injected into the
 * error-handling adapters by the composition root.
 */
const logger = winston.createLogger({
  level: "info",
  format: winston.format.json(),
  defaultMeta: { service: "realworld-express-prisma" },
  transports: [
    new winston.transports.File({
      filename: "./logs/error.log",
      level: "error",
    }),
    new winston.transports.File({ filename: "./logs/combined.log" }),
  ],
});

if (process.env.NODE_ENV !== "production") {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
      level: "debug",
    })
  );
  logger.add(
    new winston.transports.File({
      filename: "./logs/debug.log",
      level: "debug",
    })
  );
}

export default logger;
