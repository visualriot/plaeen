/**
 * Environment Variables Validation
 * Runs at application startup to ensure all required env vars are present and valid
 * This prevents silent failures or runtime crashes due to missing configuration
 */

// Define required environment variables by category
const REQUIRED_ENV_VARS = {
  // Database (critical)
  database: {
    POSTGRES_PRISMA_URL: {
      required: true,
      description: "PostgreSQL connection URL with pooling (for migrations)",
    },
    POSTGRES_URL_NON_POOLING: {
      required: true,
      description: "PostgreSQL direct connection URL (for Prisma)",
    },
  },

  // NextAuth (critical)
  auth: {
    NEXTAUTH_SECRET: {
      required: true,
      description: "Secret key for NextAuth JWT signing",
    },
    NEXTAUTH_URL: {
      required: process.env.NODE_ENV === "production",
      description: "NextAuth callback URL (required in production)",
    },
  },

  // OAuth Providers (recommended for login)
  oauth: {
    GOOGLE_ID: {
      required: false,
      description: "Google OAuth client ID",
    },
    GOOGLE_SECRET: {
      required: false,
      description: "Google OAuth client secret",
    },
  },

  // Email Service (critical for verification)
  email: {
    RESEND_API_KEY: {
      required: true,
      description: "Resend API key for email notifications",
    },
    NEXT_PUBLIC_APP_URL: {
      required: true,
      description: "Public application URL (for email links)",
    },
  },

  // Public Config (safe to expose)
  public: {
    NEXT_PUBLIC_APP_URL: {
      required: true,
      description: "Public application URL",
    },
  },
};

// Validation result type
interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validate all required environment variables
 */
export function validateEnvironmentVariables(): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Flatten all env var definitions
  const allVars = Object.values(REQUIRED_ENV_VARS).reduce(
    (acc, category) => ({ ...acc, ...category }),
    {} as Record<string, { required: boolean; description: string }>
  );

  // Check each required variable
  Object.entries(allVars).forEach(([key, config]) => {
    const value = process.env[key];

    if (config.required && !value) {
      errors.push(
        `Missing required environment variable: ${key}\n  ${config.description}`
      );
    }

    // Warn about optional OAuth but critical functionality
    if (
      key.startsWith("GOOGLE_") &&
      !value &&
      !process.env.TWITCH_ID &&
      !process.env.DISCORD_ID
    ) {
      warnings.push(
        `No OAuth providers configured. Users will only be able to use email/password authentication.`
      );
    }
  });

  // Additional validation checks
  if (process.env.NODE_ENV === "production" && !process.env.NEXTAUTH_SECRET) {
    errors.push(
      "NEXTAUTH_SECRET is required in production (use: openssl rand -base64 32)"
    );
  }

  if (process.env.NEXTAUTH_URL) {
    try {
      new URL(process.env.NEXTAUTH_URL);
    } catch {
      errors.push(
        `NEXTAUTH_URL is not a valid URL: ${process.env.NEXTAUTH_URL}`
      );
    }
  }

  if (process.env.NEXT_PUBLIC_APP_URL) {
    try {
      new URL(process.env.NEXT_PUBLIC_APP_URL);
    } catch {
      errors.push(
        `NEXT_PUBLIC_APP_URL is not a valid URL: ${process.env.NEXT_PUBLIC_APP_URL}`
      );
    }
  }

  // Check database URLs are not the same (should be pooled and direct)
  if (
    process.env.POSTGRES_PRISMA_URL &&
    process.env.POSTGRES_URL_NON_POOLING &&
    process.env.POSTGRES_PRISMA_URL === process.env.POSTGRES_URL_NON_POOLING
  ) {
    warnings.push(
      "POSTGRES_PRISMA_URL and POSTGRES_URL_NON_POOLING are identical. " +
        "This may indicate connection pooling is not properly configured."
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Log validation results
 */
export function logValidationResults(result: ValidationResult): void {
  if (result.errors.length > 0) {
    console.error("\n❌ ENVIRONMENT VALIDATION FAILED\n");
    console.error("Missing or invalid environment variables:\n");
    result.errors.forEach((error) => console.error(`  • ${error}`));
    console.error("\nApplication will not start until these are fixed.\n");
  }

  if (result.warnings.length > 0) {
    console.warn("\n⚠️  ENVIRONMENT WARNINGS\n");
    result.warnings.forEach((warning) => console.warn(`  • ${warning}`));
    console.warn("");
  }

  if (result.valid && result.warnings.length === 0) {
    console.log("✅ Environment variables validated successfully\n");
  }
}

/**
 * Throw error if validation fails (for app startup)
 */
export function assertValidEnvironment(): void {
  const result = validateEnvironmentVariables();
  logValidationResults(result);

  if (!result.valid) {
    throw new Error(
      `Environment validation failed. See errors above.\n\n` +
        `Required env vars: ${result.errors
          .map((e) => e.split("\n")[0])
          .join(", ")}`
    );
  }
}

/**
 * Get environment variable with validation
 * Useful for accessing env vars after startup validation
 */
export function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;

  if (!value) {
    throw new Error(`Environment variable not found: ${key}`);
  }

  return value;
}

/**
 * Environment variables summary for debugging
 */
export function getEnvironmentSummary(): Record<string, string> {
  return {
    NODE_ENV: process.env.NODE_ENV || "development",
    NEXTAUTH_URL: process.env.NEXTAUTH_URL ? "✓ set" : "✗ not set",
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ? "✓ set" : "✗ not set",
    POSTGRES_PRISMA_URL: process.env.POSTGRES_PRISMA_URL
      ? "✓ set"
      : "✗ not set",
    POSTGRES_URL_NON_POOLING: process.env.POSTGRES_URL_NON_POOLING
      ? "✓ set"
      : "✗ not set",
    GOOGLE_ID: process.env.GOOGLE_ID ? "✓ set" : "✗ not set",
    RESEND_API_KEY: process.env.RESEND_API_KEY ? "✓ set" : "✗ not set",
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL
      ? "✓ set"
      : "✗ not set",
  };
}
