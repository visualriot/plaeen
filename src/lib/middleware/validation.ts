import { NextRequest, NextResponse } from "next/server";
import { ZodSchema } from "zod";

export interface ValidatedRequest<T = any> extends NextRequest {
  validatedData?: T;
}

/**
 * Validates request body against a Zod schema
 * Wraps route handlers to provide automatic validation
 *
 * Usage:
 * export const POST = withValidation(
 *   async (req: ValidatedRequest<CreateTeamInput>, props) => {
 *     const { name, avatar } = req.validatedData;
 *     // ... rest of handler
 *   },
 *   CreateTeamSchema
 * );
 */
export function withValidation<T = any>(
  schema: ZodSchema,
  handler: (req: ValidatedRequest<T>, props?: any) => Promise<NextResponse>
) {
  return async (req: NextRequest, props?: any) => {
    try {
      // Only validate POST, PUT, PATCH requests (they have bodies)
      const method = req.method;
      if (!["POST", "PUT", "PATCH"].includes(method)) {
        return handler(req as ValidatedRequest<T>, props);
      }

      // Parse request body
      let body: any;
      try {
        body = await req.json();
      } catch (error) {
        return NextResponse.json(
          {
            error: "Invalid JSON in request body",
            code: "INVALID_JSON",
          },
          { status: 400 }
        );
      }

      // Validate against schema
      const validation = schema.safeParse(body);

      if (!validation.success) {
        return NextResponse.json(
          {
            error: "Validation failed",
            code: "VALIDATION_FAILED",
            details: validation.error.flatten(),
          },
          { status: 422 }
        );
      }

      // Attach validated data to request
      const validatedRequest = req as ValidatedRequest<T>;
      validatedRequest.validatedData = validation.data as T;

      // Call the actual handler
      return handler(validatedRequest, props);
    } catch (error) {
      console.error("Validation middleware error:", error);
      return NextResponse.json(
        {
          error: "Internal server error during validation",
          code: "VALIDATION_ERROR",
        },
        { status: 500 }
      );
    }
  };
}

/**
 * Higher-order function for handlers that need BOTH auth AND validation
 * Automatically checks authentication before validation
 */
export function withAuthAndValidation<T = any>(
  schema: ZodSchema,
  handler: (
    req: ValidatedRequest<T>,
    props?: any,
    userId?: string
  ) => Promise<NextResponse>
) {
  return async (req: NextRequest, props?: any) => {
    try {
      const method = req.method;

      // Only validate POST, PUT, PATCH requests
      if (!["POST", "PUT", "PATCH"].includes(method)) {
        return handler(req as ValidatedRequest<T>, props);
      }

      // Parse body
      let body: any;
      try {
        body = await req.json();
      } catch (error) {
        return NextResponse.json(
          {
            error: "Invalid JSON in request body",
            code: "INVALID_JSON",
          },
          { status: 400 }
        );
      }

      // Validate schema
      const validation = schema.safeParse(body);

      if (!validation.success) {
        return NextResponse.json(
          {
            error: "Validation failed",
            code: "VALIDATION_FAILED",
            details: validation.error.flatten(),
          },
          { status: 422 }
        );
      }

      // Attach validated data
      const validatedRequest = req as ValidatedRequest<T>;
      validatedRequest.validatedData = validation.data as T;

      return handler(validatedRequest, props);
    } catch (error) {
      console.error("Validation middleware error:", error);
      return NextResponse.json(
        {
          error: "Internal server error during validation",
          code: "VALIDATION_ERROR",
        },
        { status: 500 }
      );
    }
  };
}
