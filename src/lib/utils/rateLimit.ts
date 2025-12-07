/**
 * Simple in-memory rate limiter for Next.js API routes
 * Uses a sliding window approach with automatic cleanup
 */

import { NextResponse } from "next/server";

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

class RateLimiter {
  private store: RateLimitStore = {};
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor() {
    // Cleanup expired entries every 60 seconds
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 60000);
  }

  /**
   * Check if request exceeds rate limit
   * @param key - Unique identifier (IP, user ID, email, etc.)
   * @param limit - Maximum requests allowed
   * @param windowSeconds - Time window in seconds
   * @returns Object with isLimited flag and remaining requests
   */
  check(
    key: string,
    limit: number = 10,
    windowSeconds: number = 60
  ): { isLimited: boolean; remaining: number; retryAfter: number } {
    const now = Date.now();
    const entry = this.store[key];

    // Reset if window has expired
    if (!entry || now > entry.resetTime) {
      this.store[key] = {
        count: 1,
        resetTime: now + windowSeconds * 1000,
      };
      return {
        isLimited: false,
        remaining: limit - 1,
        retryAfter: 0,
      };
    }

    // Increment count
    entry.count++;

    const isLimited = entry.count > limit;
    const remaining = Math.max(0, limit - entry.count);
    const retryAfter = Math.ceil((entry.resetTime - now) / 1000);

    return {
      isLimited,
      remaining,
      retryAfter,
    };
  }

  /**
   * Cleanup expired entries
   */
  private cleanup(): void {
    const now = Date.now();
    for (const key in this.store) {
      if (this.store[key].resetTime < now) {
        delete this.store[key];
      }
    }
  }

  /**
   * Destroy the rate limiter and cleanup intervals
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.store = {};
  }
}

// Singleton instance
export const rateLimiter = new RateLimiter();

/**
 * Get client IP address from request
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded
    ? forwarded.split(",")[0].trim()
    : request.headers.get("x-real-ip") || "unknown";
  return ip;
}

/**
 * Create rate limit error response
 */
export function rateLimitResponse(retryAfter: number): NextResponse {
  return NextResponse.json(
    {
      error: "Too many requests",
      code: "RATE_LIMIT_EXCEEDED",
      retryAfter,
    },
    {
      status: 429,
      headers: {
        "Retry-After": retryAfter.toString(),
      },
    }
  );
}
