import { EmailValidator } from "./emailValidator.js";
import { TypoDetector } from "./typoDetector.js";
import { SMTPVerifier } from "./smtpVerifier.js";

/**
 * Verify email address using SMTP protocol
 * @param {string} email - Email address to verify
 * @returns {Promise<Object>} Detailed verification result
 */
export async function verifyEmail(email) {
  const startTime = Date.now();

  // Step 1: Syntax Validation
  const syntaxResult = EmailValidator.validate(email);

  if (!syntaxResult.valid) {
    return {
      email: email || "",
      result: "invalid",
      resultcode: 6,
      subresult: "invalid_syntax",
      domain: null,
      mxRecords: [],
      executiontime: (Date.now() - startTime) / 1000,
      error: syntaxResult.error,
      timestamp: new Date().toISOString(),
      didyoumean: null,
    };
  }

  const { domainPart } = syntaxResult;

  // Step 2: Check for typos
  const didYouMean = TypoDetector.getDidYouMean(email);

  if (didYouMean) {
    return {
      email,
      result: "invalid",
      resultcode: 6,
      subresult: "typo_detected",
      domain: domainPart,
      mxRecords: [],
      executiontime: (Date.now() - startTime) / 1000,
      error: "Possible typo in domain",
      timestamp: new Date().toISOString(),
      didyoumean: didYouMean,
    };
  }

  // Step 3: DNS MX Lookup
  let mxRecords;
  try {
    mxRecords = await SMTPVerifier.getMXRecords(domainPart);
  } catch (error) {
    return {
      email,
      result: "invalid",
      resultcode: 6,
      subresult: "no_mx_records",
      domain: domainPart,
      mxRecords: [],
      executiontime: (Date.now() - startTime) / 1000,
      error: error.message,
      timestamp: new Date().toISOString(),
      didyoumean: null,
    };
  }

  // Step 4: SMTP Verification
  const smtpResult = await SMTPVerifier.verifyWithFallback(email, mxRecords);

  return {
    email,
    result: smtpResult.result,
    resultcode: smtpResult.resultcode,
    subresult: smtpResult.subresult,
    domain: domainPart,
    mxRecords,
    executiontime: (Date.now() - startTime) / 1000,
    error: smtpResult.error,
    timestamp: new Date().toISOString(),
    didyoumean: null,
  };
}

/**
 * Get "Did You Mean?" suggestion for email typos
 * @param {string} email - Email address to check
 * @returns {string|null} Suggested correction or null
 */
export function getDidYouMean(email) {
  return TypoDetector.getDidYouMean(email);
}
