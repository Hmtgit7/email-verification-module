# 📧 Email Verification Module

A lightweight Node.js module for verifying email addresses using the SMTP protocol, with built-in typo detection powered by the Levenshtein algorithm.

🔗 **Repository:** [github.com/Hmtgit7/email-verification-module](https://github.com/Hmtgit7/email-verification-module)

---

## ✨ Features

- ✅ Email syntax validation
- ✅ DNS MX record lookup
- ✅ SMTP mailbox verification
- ✅ Typo detection (e.g., `gmial.com` → `gmail.com`)
- ✅ Comprehensive error handling

---

## 📦 Installation

```bash
git clone https://github.com/Hmtgit7/email-verification-module.git
cd email-verification-module
npm install
```

---

## 🎯 Usage

```javascript
import { verifyEmail, getDidYouMean } from './src/index.js';

// Verify an email address
const result = await verifyEmail('user@gmail.com');
console.log(result);

// Check for domain typos
const suggestion = getDidYouMean('user@gmial.com');
console.log(suggestion); // → 'user@gmail.com'
```

---

## 📊 Example Output

```json
{
  "email": "user@gmail.com",
  "result": "valid",
  "resultcode": 1,
  "subresult": "mailbox_exists",
  "domain": "gmail.com",
  "mxRecords": ["gmail-smtp-in.l.google.com"],
  "executiontime": 2.5,
  "error": null,
  "timestamp": "2026-02-17T14:41:00.000Z",
  "didyoumean": null
}
```

---

## 📖 Result Codes

| Code | Meaning | Description |
|------|---------|-------------|
| `1` | **Valid** | Email exists and mailbox is confirmed |
| `3` | **Unknown** | Temporary error or greylisting |
| `6` | **Invalid** | Email doesn't exist or failed syntax validation |

---

## 🧪 Testing

```bash
npm test               # Run all tests
npm run test:coverage  # Run tests with coverage report
npm start              # Run usage examples
```

---

## 🛠️ Tech Stack

| Tool | Purpose |
|------|---------|
| Node.js (ES Modules) | Runtime |
| `dns` & `net` (native) | MX lookup & SMTP connection |
| Jest | Testing framework |
| Levenshtein algorithm | Typo / domain suggestion |

---

## 📝 License

This project is licensed under the **MIT License** — free to use for personal or commercial purposes.