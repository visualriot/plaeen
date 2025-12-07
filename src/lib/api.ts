/**
 * Shared API utilities for route handlers
 * Exports commonly used dependencies to avoid repetition
 */

export { db as prisma } from "@/lib/db";
export { auth } from "@/auth";
export {
  rateLimiter,
  getClientIp,
  rateLimitResponse,
} from "@/lib/utils/rateLimit";
export {
  withValidation,
  withAuthAndValidation,
} from "@/lib/middleware/validation";
export type { ValidatedRequest } from "@/lib/middleware/validation";
