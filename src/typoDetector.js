/**
 * Typo Detector for Email Domains
 * Uses Levenshtein distance algorithm for "Did You Mean?" suggestions
 */

export class TypoDetector {
  /**
   * Common email domain typos and their corrections
   */
  static COMMON_DOMAINS = [
    "gmail.com",
    "yahoo.com",
    "hotmail.com",
    "outlook.com",
    "icloud.com",
    "aol.com",
    "protonmail.com",
    "live.com",
    "msn.com",
    "yandex.com",
    "mail.com",
    "zoho.com",
  ];

  /**
   * Calculate Levenshtein distance between two strings
   * @param {string} str1 - First string
   * @param {string} str2 - Second string
   * @returns {number} Edit distance
   */
  static levenshteinDistance(str1, str2) {
    const len1 = str1.length;
    const len2 = str2.length;

    // Create 2D array for dynamic programming
    const matrix = Array(len1 + 1)
      .fill(null)
      .map(() => Array(len2 + 1).fill(0));

    // Initialize first row and column
    for (let i = 0; i <= len1; i++) {
      matrix[i][0] = i;
    }
    for (let j = 0; j <= len2; j++) {
      matrix[0][j] = j;
    }

    // Fill matrix using dynamic programming
    for (let i = 1; i <= len1; i++) {
      for (let j = 1; j <= len2; j++) {
        const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1, // deletion
          matrix[i][j - 1] + 1, // insertion
          matrix[i - 1][j - 1] + cost, // substitution
        );
      }
    }

    return matrix[len1][len2];
  }

  /**
   * Get "Did You Mean?" suggestion for an email
   * @param {string} email - Email address to check
   * @returns {string|null} Suggested email or null
   */
  static getDidYouMean(email) {
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return null;
    }

    const [localPart, domainPart] = email.split("@");
    const domainLower = domainPart.toLowerCase();

    // Check if domain is already valid
    if (this.COMMON_DOMAINS.includes(domainLower)) {
      return null;
    }

    // Find closest matching domain with edit distance ≤ 2
    let closestDomain = null;
    let minDistance = 3; // Only suggest if distance ≤ 2

    for (const commonDomain of this.COMMON_DOMAINS) {
      const distance = this.levenshteinDistance(domainLower, commonDomain);

      if (distance < minDistance) {
        minDistance = distance;
        closestDomain = commonDomain;
      }
    }

    if (closestDomain && minDistance <= 2) {
      return `${localPart}@${closestDomain}`;
    }

    return null;
  }
}
