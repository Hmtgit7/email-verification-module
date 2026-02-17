import { verifyEmail, getDidYouMean } from "../src/index.js";
import { EmailValidator } from "../src/emailValidator.js";
import { TypoDetector } from "../src/typoDetector.js";

describe("Email Syntax Validation", () => {
  test("Valid email formats pass", () => {
    const validEmails = [
      "user@example.com",
      "test.user@domain.co.uk",
      "user+tag@example.com",
      "user_name@test-domain.com",
      "first.last@company.org",
    ];

    validEmails.forEach((email) => {
      const result = EmailValidator.validate(email);
      expect(result.valid).toBe(true);
      expect(result.error).toBeNull();
    });
  });

  test("Invalid formats rejected - missing @", () => {
    const result = EmailValidator.validate("userexample.com");
    expect(result.valid).toBe(false);
    expect(result.error).toContain("@");
  });

  test("Invalid formats rejected - double dots", () => {
    const result = EmailValidator.validate("user..name@example.com");
    expect(result.valid).toBe(false);
    expect(result.error).toContain("dots");
  });

  test("Multiple @ symbols rejected", () => {
    const result = EmailValidator.validate("user@@example.com");
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Multiple");
  });

  test("Empty string handled", () => {
    const result = EmailValidator.validate("");
    expect(result.valid).toBe(false);
    expect(result.error).toContain("empty");
  });

  test("Null/undefined handled", () => {
    expect(EmailValidator.validate(null).valid).toBe(false);
    expect(EmailValidator.validate(undefined).valid).toBe(false);
    expect(EmailValidator.validate(null).error).toBeTruthy();
  });

  test("Very long email handled", () => {
    const longEmail = "a".repeat(300) + "@example.com";
    const result = EmailValidator.validate(longEmail);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("characters");
  });

  test("Leading/trailing dots rejected", () => {
    expect(EmailValidator.validate(".user@example.com").valid).toBe(false);
    expect(EmailValidator.validate("user.@example.com").valid).toBe(false);
  });

  test("Domain without TLD rejected", () => {
    const result = EmailValidator.validate("user@localhost");
    expect(result.valid).toBe(false);
  });

  test("Local part exceeding 64 chars rejected", () => {
    const longLocal = "a".repeat(65) + "@example.com";
    const result = EmailValidator.validate(longLocal);
    expect(result.valid).toBe(false);
  });
});

describe("Typo Detection", () => {
  test("Gmail typo detected - gmial.com", () => {
    const suggestion = getDidYouMean("user@gmial.com");
    expect(suggestion).toBe("user@gmail.com");
  });

  test("Yahoo typo detected - yahooo.com", () => {
    const suggestion = getDidYouMean("user@yahooo.com");
    expect(suggestion).toBe("user@yahoo.com");
  });

  test("Hotmail typo detected - hotmial.com", () => {
    const suggestion = getDidYouMean("user@hotmial.com");
    expect(suggestion).toBe("user@hotmail.com");
  });

  test("Outlook typo detected - outlok.com", () => {
    const suggestion = getDidYouMean("user@outlok.com");
    expect(suggestion).toBe("user@outlook.com");
  });

  test("No suggestion for valid domains", () => {
    expect(getDidYouMean("user@gmail.com")).toBeNull();
    expect(getDidYouMean("user@yahoo.com")).toBeNull();
    expect(getDidYouMean("user@hotmail.com")).toBeNull();
  });

  test("No suggestion for completely different domains", () => {
    const suggestion = getDidYouMean("user@mycompany.com");
    expect(suggestion).toBeNull();
  });

  test("Handles invalid input gracefully", () => {
    expect(getDidYouMean("")).toBeNull();
    expect(getDidYouMean("notemail")).toBeNull();
    expect(getDidYouMean(null)).toBeNull();
  });
});

describe("Levenshtein Distance Algorithm", () => {
  test("Calculates correct edit distance", () => {
    expect(TypoDetector.levenshteinDistance("gmial", "gmail")).toBe(2);
    expect(TypoDetector.levenshteinDistance("yahooo", "yahoo")).toBe(1);
    expect(TypoDetector.levenshteinDistance("hotmial", "hotmail")).toBe(2);
    expect(TypoDetector.levenshteinDistance("outlok", "outlook")).toBe(1);
  });

  test("Distance of 0 for identical strings", () => {
    expect(TypoDetector.levenshteinDistance("gmail", "gmail")).toBe(0);
  });

  test("Does not suggest if distance > 2", () => {
    const suggestion = getDidYouMean("user@abcdef.com");
    expect(suggestion).toBeNull();
  });
});

describe("Full Email Verification - Edge Cases", () => {
  test("Returns proper structure for invalid syntax", async () => {
    const result = await verifyEmail("invalid@@test.com");
    expect(result).toHaveProperty("email");
    expect(result).toHaveProperty("result");
    expect(result).toHaveProperty("resultcode");
    expect(result).toHaveProperty("subresult");
    expect(result).toHaveProperty("domain");
    expect(result).toHaveProperty("mxRecords");
    expect(result).toHaveProperty("executiontime");
    expect(result).toHaveProperty("error");
    expect(result).toHaveProperty("timestamp");
    expect(result).toHaveProperty("didyoumean");
    expect(result.result).toBe("invalid");
    expect(result.resultcode).toBe(6);
    expect(result.subresult).toBe("invalid_syntax");
  });

  test("Handles typo with proper subresult", async () => {
    const result = await verifyEmail("test@gmial.com");
    expect(result.result).toBe("invalid");
    expect(result.subresult).toBe("typo_detected");
    expect(result.didyoumean).toBe("test@gmail.com");
    expect(result.resultcode).toBe(6);
  });

  test("Execution time is recorded", async () => {
    const result = await verifyEmail("invalid@test");
    expect(result.executiontime).toBeGreaterThanOrEqual(0);
    expect(typeof result.executiontime).toBe("number");
  });

  test("Timestamp is in ISO format", async () => {
    const result = await verifyEmail("test@example.com");
    expect(result.timestamp).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    );
  });

  test("Handles empty email", async () => {
    const result = await verifyEmail("");
    expect(result.result).toBe("invalid");
    expect(result.resultcode).toBe(6);
  });
});
