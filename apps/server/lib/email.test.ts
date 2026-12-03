import { createServer, type AddressInfo } from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";
import { sendEmail } from "./email";

const { resendSend } = vi.hoisted(() => ({ resendSend: vi.fn() }));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send: resendSend };
  },
}));

const email = {
  to: "local-recipient@example.test",
  from: "local-sender@example.test",
  subject: "Password reset test",
  html: "<p>Reset link body</p>",
};

describe("email delivery", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("delivers the development email to a loopback-only SMTP sink", async () => {
    const commands: string[] = [];
    const message: string[] = [];
    const server = createServer((socket) => {
      socket.setEncoding("utf8");
      socket.setTimeout(2_000, () => socket.destroy());
      socket.write("220 loopback.test ESMTP test sink\r\n");

      let buffer = "";
      let readingData = false;
      socket.on("data", (chunk) => {
        buffer += chunk;
        let end = buffer.indexOf("\r\n");
        while (end !== -1) {
          const line = buffer.slice(0, end);
          buffer = buffer.slice(end + 2);
          if (readingData) {
            if (line === ".") {
              readingData = false;
              socket.write("250 accepted\r\n");
            } else {
              message.push(line);
            }
          } else {
            commands.push(line);
            if (line === "DATA") {
              readingData = true;
              socket.write("354 send data\r\n");
            } else if (line === "QUIT") {
              socket.end("221 goodbye\r\n");
            } else {
              socket.write("250 OK\r\n");
            }
          }
          end = buffer.indexOf("\r\n");
        }
      });
    });

    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });

    try {
      vi.stubEnv("EMAIL_TRANSPORT", "smtp");
      vi.stubEnv("SMTP_HOST", "127.0.0.1");
      vi.stubEnv("SMTP_PORT", String((server.address() as AddressInfo).port));

      const result = await sendEmail(email);
      expect(result).toMatchObject({ accepted: [email.to] });
      expect(commands).toContain(`MAIL FROM:<${email.from}>`);
      expect(commands).toContain(`RCPT TO:<${email.to}>`);
      expect(message).toContain(`Subject: ${email.subject}`);
      expect(message).toContain(email.html);
      expect(resendSend).not.toHaveBeenCalled();
    } finally {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
  });

  it("keeps the default HTTP email provider unchanged", async () => {
    vi.stubEnv("EMAIL_TRANSPORT", "");
    vi.stubEnv("RESEND_API_KEY", "local-dummy-key");
    resendSend.mockResolvedValueOnce({ data: { id: "fake-id" } });

    await expect(sendEmail(email)).resolves.toEqual({ data: { id: "fake-id" } });
    expect(resendSend).toHaveBeenCalledExactlyOnceWith(email);
  });
});
