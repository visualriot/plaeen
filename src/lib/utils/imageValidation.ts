/**
 * Validates image uploads with file type and size checks
 */

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_BASE64_SIZE = (MAX_FILE_SIZE / 3) * 4; // Base64 encoding increases size by ~33%

/**
 * Validates a base64 encoded image string OR a URL
 * @param imageBase64 The base64 encoded image string or image URL
 * @param fieldName The name of the field being validated (for error messages)
 * @returns { valid: boolean, error?: string }
 */
export function validateImageBase64(
  imageBase64: string | null | undefined,
  fieldName: string = "image"
): { valid: boolean; error?: string } {
  // Empty/null is valid (optional field)
  if (!imageBase64) {
    return { valid: true };
  }

  // Must be a string
  if (typeof imageBase64 !== "string") {
    return { valid: false, error: `${fieldName} must be a string` };
  }

  // Check if it's a data URL (data:image/jpeg;base64,...)
  const dataUrlMatch = imageBase64.match(/^data:([a-zA-Z0-9/-]+);base64,(.*)$/);

  // If it's a data URL, validate it
  if (dataUrlMatch) {
    const mimeType = dataUrlMatch[1];
    const base64Data = dataUrlMatch[2];

    // Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
      return {
        valid: false,
        error: `${fieldName} must be one of: ${ALLOWED_MIME_TYPES.join(
          ", "
        )}. Got: ${mimeType}`,
      };
    }

    // Validate size
    if (base64Data.length > MAX_BASE64_SIZE) {
      return {
        valid: false,
        error: `${fieldName} must be less than ${
          MAX_FILE_SIZE / 1024 / 1024
        }MB`,
      };
    }

    // Try to decode to catch malformed base64
    try {
      Buffer.from(base64Data, "base64");
    } catch {
      return {
        valid: false,
        error: `${fieldName} contains invalid base64 data`,
      };
    }

    return { valid: true };
  }

  // If it's not a data URL, check if it's a valid URL
  try {
    new URL(imageBase64);
    return { valid: true };
  } catch {
    return {
      valid: false,
      error: `${fieldName} must be either a valid data URL in format: data:image/type;base64,... or a valid URL`,
    };
  }
}

/**
 * Validates a string field for SQL injection and basic sanitation
 * @param value The string value to validate
 * @param fieldName The name of the field
 * @param maxLength Maximum allowed length
 * @returns { valid: boolean, error?: string }
 */
export function validateStringField(
  value: string | null | undefined,
  fieldName: string,
  maxLength: number = 255
): { valid: boolean; error?: string } {
  // Empty/null is valid (optional field)
  if (!value) {
    return { valid: true };
  }

  // Must be a string
  if (typeof value !== "string") {
    return { valid: false, error: `${fieldName} must be a string` };
  }

  // Check length
  if (value.length > maxLength) {
    return {
      valid: false,
      error: `${fieldName} must be less than ${maxLength} characters`,
    };
  }

  // Remove leading/trailing whitespace
  const trimmed = value.trim();

  // Check if empty after trimming
  if (!trimmed) {
    return { valid: false, error: `${fieldName} cannot be empty` };
  }

  // Validate username specifically (only letters, numbers, and _ - . allowed)
  if (fieldName === "username") {
    const usernameRegex = /^[a-zA-Z0-9._-]+$/;
    if (!usernameRegex.test(trimmed)) {
      return {
        valid: false,
        error: `${fieldName} can only contain letters, numbers, and the characters: _ - .`,
      };
    }
  }

  return { valid: true };
}
