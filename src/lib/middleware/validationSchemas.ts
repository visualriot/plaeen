import * as z from "zod";

/**
 * API Request Validation Schemas
 * Used with withValidation middleware to ensure type-safe request handling
 */

// ============================================================================
// USER API SCHEMAS
// ============================================================================

export const UpdateUserSchema = z.object({
  name: z
    .string()
    .min(1, "Name cannot be empty")
    .max(25, "Name must be 25 characters or less")
    .trim()
    .optional()
    .or(z.null()),
  image: z
    .string()
    .regex(
      /^data:image\/(png|jpg|jpeg|gif|webp);base64,/,
      "Image must be a valid base64 data URL"
    )
    .optional()
    .or(z.null()),
});

export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;

// ============================================================================
// TEAM API SCHEMAS
// ============================================================================

export const CreateTeamSchema = z.object({
  name: z
    .string()
    .min(1, "Team name cannot be empty")
    .max(30, "Team name must be 30 characters or less")
    .trim(),
  avatar: z
    .string()
    .regex(
      /^data:image\/(png|jpg|jpeg|gif|webp);base64,/,
      "Avatar must be a valid base64 data URL"
    ),
});

export type CreateTeamInput = z.infer<typeof CreateTeamSchema>;

export const UpdateTeamSchema = z.object({
  teamId: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseInt(val, 10) : val)),
  teamName: z
    .string()
    .min(1, "Team name cannot be empty")
    .max(30, "Team name must be 30 characters or less")
    .trim(),
  image: z
    .string()
    .regex(
      /^data:image\/(png|jpg|jpeg|gif|webp);base64,/,
      "Image must be a valid base64 data URL"
    )
    .optional()
    .or(z.null()),
});

export type UpdateTeamInput = z.infer<typeof UpdateTeamSchema>;

// ============================================================================
// WISHLIST API SCHEMAS
// ============================================================================

export const AddToWishlistSchema = z.object({
  gameId: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseInt(val, 10) : val)),
  gameName: z
    .string()
    .min(1, "Game name cannot be empty")
    .max(100, "Game name must be 100 characters or less"),
  backgroundImage: z
    .string()
    .url("Background image must be a valid URL")
    .optional()
    .or(z.null()),
  genres: z
    .array(z.string())
    .min(0, "Genres must be an array")
    .optional()
    .or(z.null()),
  teamId: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseInt(val, 10) : val))
    .optional()
    .or(z.null()),
});

export type AddToWishlistInput = z.infer<typeof AddToWishlistSchema>;

// ============================================================================
// GAME SESSION API SCHEMAS
// ============================================================================

export const CreateGameSessionSchema = z.object({
  gameTitle: z
    .string()
    .min(1, "Game title cannot be empty")
    .max(100, "Game title must be 100 characters or less"),
  gameImage: z
    .string()
    .url("Game image must be a valid URL")
    .optional()
    .or(z.null()),
  preferredDateOption: z.enum(["specificDate", "recurring", "noPreference"], {
    errorMap: () => ({
      message:
        "Preferred date option must be 'specificDate', 'recurring', or 'noPreference'",
    }),
  }),
  preferredDate: z.string().datetime().optional().or(z.null()),
  minPlayers: z
    .number()
    .int()
    .min(2, "Minimum players must be at least 2")
    .max(100, "Maximum players must be at most 100")
    .optional(),
  maxPlayers: z
    .number()
    .int()
    .min(2, "Maximum players must be at least 2")
    .max(100, "Maximum players must be at most 100")
    .optional(),
  notes: z
    .string()
    .max(500, "Notes must be 500 characters or less")
    .optional()
    .or(z.null()),
});

export type CreateGameSessionInput = z.infer<typeof CreateGameSessionSchema>;

export const UpdateGameSessionSchema = z.object({
  sessionId: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseInt(val, 10) : val)),
  gameTitle: z
    .string()
    .min(1, "Game title cannot be empty")
    .max(100, "Game title must be 100 characters or less")
    .optional(),
  gameImage: z
    .string()
    .url("Game image must be a valid URL")
    .optional()
    .or(z.null()),
  preferredDateOption: z
    .enum(["specificDate", "recurring", "noPreference"])
    .optional(),
  preferredDate: z.string().datetime().optional().or(z.null()),
  minPlayers: z.number().int().min(2).max(100).optional(),
  maxPlayers: z.number().int().min(2).max(100).optional(),
  notes: z
    .string()
    .max(500, "Notes must be 500 characters or less")
    .optional()
    .or(z.null()),
  status: z.enum(["scheduled", "cancelled", "completed"]).optional(),
});

export type UpdateGameSessionInput = z.infer<typeof UpdateGameSessionSchema>;

// ============================================================================
// TIMESLOT API SCHEMAS
// ============================================================================

export const CreateTimeslotSchema = z.object({
  startTime: z.string().datetime("Start time must be a valid ISO datetime"),
  endTime: z.string().datetime("End time must be a valid ISO datetime"),
});

export type CreateTimeslotInput = z.infer<typeof CreateTimeslotSchema>;

export const UpdateTimeslotSchema = z.object({
  timeslotId: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseInt(val, 10) : val)),
  startTime: z.string().datetime("Start time must be a valid ISO datetime"),
  endTime: z.string().datetime("End time must be a valid ISO datetime"),
});

export type UpdateTimeslotInput = z.infer<typeof UpdateTimeslotSchema>;

// ============================================================================
// PLAYER API SCHEMAS
// ============================================================================

export const AddPlayerSchema = z.object({
  playerId: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseInt(val, 10) : val)),
});

export type AddPlayerInput = z.infer<typeof AddPlayerSchema>;

export const RemovePlayerSchema = z.object({
  playerId: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseInt(val, 10) : val)),
});

export type RemovePlayerInput = z.infer<typeof RemovePlayerSchema>;

// ============================================================================
// AVAILABILITY API SCHEMAS
// ============================================================================

export const UpdateAvailabilitySchema = z.object({
  availabilityData: z.record(
    z.string(),
    z.record(z.string(), z.enum(["available", "unavailable", "maybe"]))
  ),
});

export type UpdateAvailabilityInput = z.infer<typeof UpdateAvailabilitySchema>;
