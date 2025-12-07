/**
 * Centralized logging utility for the application
 *
 * In development: logs to console
 * In production: logs are structured for monitoring and debugging
 *
 * Usage:
 * import { logger } from "@/lib/utils/logger";
 *
 * logger.error("Error message", { context: "optional context" });
 * logger.warn("Warning message");
 * logger.info("Info message");
 * logger.debug("Debug message"); // Only in development
 */

const isDevelopment = process.env.NODE_ENV === "development";

interface LogContext {
  [key: string]: any;
}

/**
 * Structured logging with support for different environments
 */
export const logger = {
  /**
   * Log an error - always logged
   * In production, these should be sent to error tracking service (Sentry, etc.)
   */
  error: (message: string, context?: LogContext) => {
    const timestamp = new Date().toISOString();
    const logData = {
      level: "ERROR",
      timestamp,
      message,
      ...(context && { context }),
    };

    if (isDevelopment) {
      console.error(`[${timestamp}] ERROR:`, message, context || "");
    } else {
      // In production, log to monitoring service
      // TODO: Integrate with Sentry, LogRocket, or similar
      // For now, log to stdout for container/serverless logging
      console.error(JSON.stringify(logData));
    }
  },

  /**
   * Log a warning
   */
  warn: (message: string, context?: LogContext) => {
    const timestamp = new Date().toISOString();
    const logData = {
      level: "WARN",
      timestamp,
      message,
      ...(context && { context }),
    };

    if (isDevelopment) {
      console.warn(`[${timestamp}] WARN:`, message, context || "");
    } else {
      console.warn(JSON.stringify(logData));
    }
  },

  /**
   * Log info - useful information
   */
  info: (message: string, context?: LogContext) => {
    const timestamp = new Date().toISOString();
    const logData = {
      level: "INFO",
      timestamp,
      message,
      ...(context && { context }),
    };

    if (isDevelopment) {
      console.log(`[${timestamp}] INFO:`, message, context || "");
    } else {
      console.log(JSON.stringify(logData));
    }
  },

  /**
   * Log debug information - only in development
   */
  debug: (message: string, context?: LogContext) => {
    if (isDevelopment) {
      const timestamp = new Date().toISOString();
      console.debug(`[${timestamp}] DEBUG:`, message, context || "");
    }
  },
};
