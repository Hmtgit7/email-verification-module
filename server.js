import express from "express";
import { verifyEmail, getDidYouMean } from "./src/index.js";
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, 'public')));


// Health check endpoint
app.get("/", (req, res) => {
  res.json({
    status: "running",
    message: "Email Verification API",
    endpoints: {
      verify: "POST /api/verify",
      typo: "POST /api/typo-check",
    },
  });
});

// Email verification endpoint
app.post("/api/verify", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        error: "Email is required",
      });
    }

    const result = await verifyEmail(email);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: "Verification failed",
      message: error.message,
    });
  }
});

// Typo check endpoint
app.post("/api/typo-check", (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        error: "Email is required",
      });
    }

    const suggestion = getDidYouMean(email);
    res.json({
      email,
      suggestion,
      hasTypo: suggestion !== null,
    });
  } catch (error) {
    res.status(500).json({
      error: "Typo check failed",
      message: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
