/\*\*

- Request Validation Middleware - Implementation Guide
-
- This file demonstrates how to use the validation middleware to validate
- API request bodies with Zod schemas, reducing boilerplate and improving
- type safety and consistency.
  \*/

// ============================================================================
// BASIC USAGE EXAMPLE
// ============================================================================

/\*\*

- Example 1: Simple POST endpoint with automatic validation
-
- BEFORE (Manual Validation):
- ```

  ```
- export async function POST(req: Request) {
- try {
-     const body = await req.json();
-     if (!body.name || !body.email) {
-       return NextResponse.json({ error: "Missing fields" }, { status: 422 });
-     }
-     if (body.name.length > 100) {
-       return NextResponse.json({ error: "Name too long" }, { status: 422 });
-     }
-     // ... rest of handler
- } catch (error) {
-     if (error instanceof Error && error.message.includes("JSON")) {
-       return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
-     }
- }
- }
- ```

  ```
-
- AFTER (With Validation Middleware):
- ```

  ```
- const MySchema = z.object({
- name: z.string().min(1).max(100),
- email: z.string().email(),
- });
-
- export const POST = withValidation(MySchema, async (req) => {
- const { name, email } = req.validatedData;
- // validatedData is already type-safe and validated
- });
- ```
  */
  ```

// ============================================================================
// COMPLETE EXAMPLE: Team Creation
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import { withValidation, ValidatedRequest } from "@/lib/api";
import { CreateTeamSchema, type CreateTeamInput } from "@/lib/middleware/validationSchemas";
import \* as z from "zod";

// Define the schema for the request body
const TeamCreationSchema = z.object({
name: z
.string()
.min(1, "Team name is required")
.max(30, "Team name must be 30 characters or less"),
avatar: z
.string()
.regex(/^data:image/, "Avatar must be a base64 image"),
});

// Wrap handler with validation middleware
export const POST = withValidation(TeamCreationSchema, teamCreationHandler);

// Handler automatically receives validated data
async function teamCreationHandler(
req: ValidatedRequest<z.infer<typeof TeamCreationSchema>>
) {
try {
const { name, avatar } = req.validatedData;
// name and avatar are guaranteed to be valid
// TypeScript knows their types

    // Your business logic here
    return NextResponse.json(
      { teamId: 1, name, avatar },
      { status: 201 }
    );

} catch (error) {
return NextResponse.json(
{ error: "Internal server error" },
{ status: 500 }
);
}
}

// ============================================================================
// KEY BENEFITS
// ============================================================================

/\*\*

- 1.  AUTOMATIC JSON PARSING & ERROR HANDLING
- - Handles invalid JSON gracefully with 400 response
- - No more try/catch for JSON.parse()
-
- 2.  SCHEMA-BASED VALIDATION
- - Single source of truth for request validation
- - Reusable schemas across multiple handlers
- - Clear error messages for validation failures
-
- 3.  TYPE SAFETY
- - ValidatedRequest<T> provides TypeScript inference
- - req.validatedData is properly typed
- - No more type casting or "as any" hacks
-
- 4.  CONSISTENT ERROR RESPONSES
- - All validation errors return 422 with schema.flatten() details
- - Clients get detailed field-level error information
- - No more inconsistent error handling across routes
-
- 5.  DRY PRINCIPLE
- - Removes repetitive validation code from handlers
- - Easy to maintain and update validation rules
- - One schema per request type
    \*/

// ============================================================================
// ERROR RESPONSE EXAMPLES
// ============================================================================

/\*\*

- Invalid JSON:
- Status: 400
- Response: {
- error: "Invalid JSON in request body",
- code: "INVALID_JSON"
- }
-
- Validation Failed (missing or invalid fields):
- Status: 422
- Response: {
- error: "Validation failed",
- code: "VALIDATION_FAILED",
- details: {
-     fieldErrors: {
-       name: ["Team name must be 30 characters or less"],
-       avatar: ["Avatar must be a base64 image"]
-     },
-     formErrors: []
- }
- }
  \*/

// ============================================================================
// DEFINING NEW SCHEMAS
// ============================================================================

/\*\*

- Location: src/lib/middleware/validationSchemas.ts
-
- Template for adding new schemas:
-
- export const YourActionSchema = z.object({
- fieldName: z
-     .string()
-     .min(1, "Field cannot be empty")
-     .max(100, "Field must be 100 characters or less"),
- numberField: z
-     .number()
-     .int()
-     .min(0, "Must be positive"),
- enumField: z.enum(["option1", "option2"], {
-     errorMap: () => ({ message: "Invalid option" }),
- }),
- optionalField: z
-     .string()
-     .optional()
-     .or(z.null()),
- });
-
- export type YourActionInput = z.infer<typeof YourActionSchema>;
  \*/

// ============================================================================
// MIGRATION CHECKLIST
// ============================================================================

/\*\*

- To migrate an existing endpoint to use validation middleware:
-
- 1.  ✅ Add schema to validationSchemas.ts (or use existing one)
- - Define all expected fields
- - Add validation rules and error messages
- - Export the inferred type
-
- 2.  ✅ Update imports in route handler
- - Remove: import { validateImageBase64, validateStringField }
- - Add: import { withValidation, ValidatedRequest } from "@/lib/api"
- - Add: import { YourSchema, type YourInput } from "@/lib/middleware/validationSchemas"
-
- 3.  ✅ Wrap handler with withValidation
- - export const POST = withValidation(YourSchema, postHandler);
- - Create async function postHandler(req: ValidatedRequest<YourInput>)
-
- 4.  ✅ Update handler function
- - Remove: const body = await req.json()
- - Remove: manual validation code
- - Use: const { field } = req.validatedData
-
- 5.  ✅ Remove unused imports
- - validateImageBase64, validateStringField if not used elsewhere
-
- 6.  ✅ Test with invalid data
- - Missing required fields
- - Invalid data types
- - Invalid formats (emails, URLs, etc.)
- - Out of range values
    \*/

// ============================================================================
// OPTIONAL: ADVANCED PATTERNS
// ============================================================================

/\*\*

- Pattern: Custom validation logic after schema validation
-
- export const POST = withValidation(MySchema, async (req) => {
- const { userId, teamId } = req.validatedData;
-
- // Schema validation is already done, now check business logic
- const team = await prisma.team.findUnique({ where: { id: teamId } });
- if (!team) {
-     return NextResponse.json({ error: "Team not found" }, { status: 404 });
- }
-
- if (team.userId !== userId) {
-     return NextResponse.json({ error: "Forbidden" }, { status: 403 });
- }
-
- // Continue with business logic
- });
  \*/

/\*\*

- Pattern: Transform values before passing to handler
-
- const MySchema = z.object({
- teamId: z
-     .union([z.string(), z.number()])
-     .transform((val) => typeof val === "string" ? parseInt(val, 10) : val),
- date: z
-     .string()
-     .transform((val) => new Date(val)),
- });
-
- // In handler:
- const { teamId, date } = req.validatedData;
- // teamId is guaranteed to be number
- // date is guaranteed to be Date object
  \*/
