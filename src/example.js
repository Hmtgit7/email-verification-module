import { verifyEmail, getDidYouMean } from "./index.js";

async function runExamples() {
  console.log("=== Email Verification Module Examples ===\n");

  // Example 1: Valid email
  console.log("1. Testing valid email:");
  try {
    const result1 = await verifyEmail("test@gmail.com");
    console.log(JSON.stringify(result1, null, 2));
  } catch (error) {
    console.error("Error:", error.message);
  }
  console.log("\n---\n");

  // Example 2: Typo detection
  console.log("2. Testing typo detection:");
  try {
    const result2 = await verifyEmail("user@gmial.com");
    console.log(JSON.stringify(result2, null, 2));
  } catch (error) {
    console.error("Error:", error.message);
  }
  console.log("\n---\n");

  // Example 3: Invalid syntax
  console.log("3. Testing invalid syntax:");
  try {
    const result3 = await verifyEmail("invalid..email@test.com");
    console.log(JSON.stringify(result3, null, 2));
  } catch (error) {
    console.error("Error:", error.message);
  }
  console.log("\n---\n");

  // Example 4: Missing @ symbol
  console.log("4. Testing missing @ symbol:");
  try {
    const result4 = await verifyEmail("invalidemail.com");
    console.log(JSON.stringify(result4, null, 2));
  } catch (error) {
    console.error("Error:", error.message);
  }
  console.log("\n---\n");

  // Example 5: Using getDidYouMean directly
  console.log("5. Using getDidYouMean function:");
  const typos = [
    "user@gmial.com",
    "test@yahooo.com",
    "admin@hotmial.com",
    "user@outlok.com",
  ];

  typos.forEach((email) => {
    const suggestion = getDidYouMean(email);
    console.log(`${email} -> ${suggestion}`);
  });
}

runExamples().catch(console.error);
