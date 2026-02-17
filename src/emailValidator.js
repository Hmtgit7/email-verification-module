/**
 * Email Syntax Validator
 * Validates email format using comprehensive regex and additional checks
 */

export class EmailValidator {
  /**
   * RFC 5322 compliant email regex with practical constraints
   */
  static EMAIL_REGEX =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

  /**
   * Validates email syntax
   * @param {string} email - Email address to validate
   * @returns {Object} Validation result
   */
  static validate(email) {
    if (!email || typeof email !== "string") {
      return {
        valid: false,
        error: "Email must be a non-empty string",
      };
    }

    const trimmedEmail = email.trim();

    // Check for empty string
    if (trimmedEmail.length === 0) {
      return {
        valid: false,
        error: "Email cannot be empty",
      };
    }

    // Check length constraints
    if (trimmedEmail.length > 320) {
      return {
        valid: false,
        error: "Email exceeds maximum length (320 characters)",
      };
    }

    // Check for multiple @ symbols
    const atCount = (trimmedEmail.match(/@/g) || []).length;
    if (atCount !== 1) {
      return {
        valid: false,
        error:
          atCount === 0 ? "Missing @ symbol" : "Multiple @ symbols not allowed",
      };
    }

    // Split local and domain parts
    const [localPart, domainPart] = trimmedEmail.split("@");

    // Validate local part
    if (localPart.length === 0 || localPart.length > 64) {
      return {
        valid: false,
        error: "Local part must be 1-64 characters",
      };
    }

    // Check for consecutive dots
    if (localPart.includes("..") || domainPart.includes("..")) {
      return {
        valid: false,
        error: "Consecutive dots are not allowed",
      };
    }

    // Check for leading/trailing dots
    if (localPart.startsWith(".") || localPart.endsWith(".")) {
      return {
        valid: false,
        error: "Local part cannot start or end with a dot",
      };
    }

    // Validate domain part
    if (domainPart.length === 0 || domainPart.length > 255) {
      return {
        valid: false,
        error: "Domain must be 1-255 characters",
      };
    }

    // Check for valid TLD
    const domainParts = domainPart.split(".");
    if (domainParts.length < 2) {
      return {
        valid: false,
        error: "Domain must have at least one dot",
      };
    }

    const tld = domainParts[domainParts.length - 1];
    if (tld.length < 2) {
      return {
        valid: false,
        error: "Top-level domain must be at least 2 characters",
      };
    }

    // Final regex check
    if (!this.EMAIL_REGEX.test(trimmedEmail)) {
      return {
        valid: false,
        error: "Invalid email format",
      };
    }

    return {
      valid: true,
      localPart,
      domainPart,
      error: null,
    };
  }
}
