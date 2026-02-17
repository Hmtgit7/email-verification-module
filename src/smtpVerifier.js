import dns from "dns";
import net from "net";
import { promisify } from "util";

const resolveMx = promisify(dns.resolveMx);

/**
 * SMTP Email Verifier
 * Connects to mail server and verifies mailbox existence
 */

export class SMTPVerifier {
  static TIMEOUT = 10000; // 10 seconds
  static SMTP_PORT = 25;

  /**
   * Get MX records for a domain
   * @param {string} domain - Domain to lookup
   * @returns {Promise<Array>} MX records sorted by priority
   */
  static async getMXRecords(domain) {
    try {
      const records = await resolveMx(domain);
      return records
        .sort((a, b) => a.priority - b.priority)
        .map((record) => record.exchange);
    } catch (error) {
      throw new Error(`MX lookup failed: ${error.message}`);
    }
  }

  /**
   * Connect to SMTP server and verify mailbox
   * @param {string} mxHost - Mail server hostname
   * @param {string} email - Email address to verify
   * @returns {Promise<Object>} Verification result
   */
  static async verifyMailbox(mxHost, email) {
    return new Promise((resolve) => {
      const socket = net.createConnection(this.SMTP_PORT, mxHost);
      let response = "";
      let commandStep = 0;

      const commands = [
        `HELO verify.example.com\r\n`,
        `MAIL FROM:<verify@example.com>\r\n`,
        `RCPT TO:<${email}>\r\n`,
        `QUIT\r\n`,
      ];

      const cleanup = () => {
        try {
          socket.destroy();
        } catch (err) {
          // Socket already destroyed
        }
      };

      const timeout = setTimeout(() => {
        cleanup();
        resolve({
          result: "unknown",
          resultcode: 3,
          subresult: "connection_timeout",
          error: "SMTP connection timeout",
        });
      }, this.TIMEOUT);

      socket.on("data", (data) => {
        response += data.toString();
        const lines = response.split("\r\n");

        for (const line of lines) {
          if (!line || line.length < 3) continue;

          const code = parseInt(line.substring(0, 3));

          // Check if response is complete (no dash after code)
          if (line[3] !== "-") {
            if (code === 220 && commandStep === 0) {
              // Server ready, send HELO
              socket.write(commands[commandStep++]);
            } else if (code === 250 && commandStep === 1) {
              // HELO accepted, send MAIL FROM
              socket.write(commands[commandStep++]);
            } else if (code === 250 && commandStep === 2) {
              // MAIL FROM accepted, send RCPT TO
              socket.write(commands[commandStep++]);
            } else if (commandStep === 3) {
              // RCPT TO response
              clearTimeout(timeout);
              cleanup();

              if (code === 250) {
                resolve({
                  result: "valid",
                  resultcode: 1,
                  subresult: "mailbox_exists",
                  error: null,
                });
              } else if (code === 550 || code === 551 || code === 553) {
                resolve({
                  result: "invalid",
                  resultcode: 6,
                  subresult: "mailbox_does_not_exist",
                  error: `SMTP error ${code}: ${line.substring(4)}`,
                });
              } else if (code === 450 || code === 451 || code === 452) {
                resolve({
                  result: "unknown",
                  resultcode: 3,
                  subresult: "greylisted",
                  error: `Temporary error ${code}: Greylisting or rate limiting`,
                });
              } else if (code === 421) {
                resolve({
                  result: "unknown",
                  resultcode: 3,
                  subresult: "service_unavailable",
                  error: `Service unavailable: ${line.substring(4)}`,
                });
              } else {
                resolve({
                  result: "unknown",
                  resultcode: 3,
                  subresult: "smtp_error",
                  error: `SMTP error ${code}: ${line.substring(4)}`,
                });
              }
              return;
            }
            response = "";
          }
        }
      });

      socket.on("error", (err) => {
        clearTimeout(timeout);
        cleanup();
        resolve({
          result: "unknown",
          resultcode: 3,
          subresult: "connection_error",
          error: `Connection error: ${err.message}`,
        });
      });

      socket.on("timeout", () => {
        clearTimeout(timeout);
        cleanup();
        resolve({
          result: "unknown",
          resultcode: 3,
          subresult: "connection_timeout",
          error: "Socket timeout",
        });
      });

      socket.setTimeout(this.TIMEOUT);
    });
  }

  /**
   * Verify email with fallback to multiple MX records
   * @param {string} email - Email address to verify
   * @param {Array} mxRecords - MX records to try
   * @returns {Promise<Object>} Verification result
   */
  static async verifyWithFallback(email, mxRecords) {
    for (let i = 0; i < Math.min(mxRecords.length, 3); i++) {
      const result = await this.verifyMailbox(mxRecords[i], email);

      // If we get a definitive result, return it
      if (result.result === "valid" || result.result === "invalid") {
        return result;
      }

      // If connection error, try next MX record
      if (result.subresult === "connection_error" && i < mxRecords.length - 1) {
        continue;
      }

      return result;
    }

    return {
      result: "unknown",
      resultcode: 3,
      subresult: "all_mx_failed",
      error: "All MX servers failed to respond",
    };
  }
}
