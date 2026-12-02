import { Resend } from "resend";

type SendArgs = {
  to: string;
  subject: string;
  html: string;
  apiKey?: string;
  from?: string;
};

export async function sendEmail({ to, subject, html, apiKey, from }: SendArgs) {
  if (!apiKey) {
    console.info(`[email:dev] to=${to} subject=${subject}`);
    console.info(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    return;
  }

  const resend = new Resend(apiKey);
  const result = await resend.emails.send({
    from: from ?? "LatsMarbls <noreply@example.com>",
    to,
    subject,
    html,
  });

  if (result.error) {
    throw new Error(`Resend error: ${result.error.message}`);
  }
}

export function resetPasswordEmail(url: string) {
  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px">
      <h1 style="font-size:20px;margin:0 0 8px">Reset your password</h1>
      <p style="color:#525252;font-size:14px;line-height:22px">
        Use the button below to choose a new password. The link expires in one hour.
      </p>
      <p style="margin:24px 0">
        <a href="${url}" style="background:#171717;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-size:14px">
          Reset password
        </a>
      </p>
      <p style="color:#8e8e8e;font-size:12px">
        If you didn't request this, you can ignore this email.
      </p>
    </div>
  `;
}

export function inviteEmail(url: string, role: string) {
  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px">
      <h1 style="font-size:20px;margin:0 0 8px">You're invited to LatsMarbls</h1>
      <p style="color:#525252;font-size:14px;line-height:22px">
        You've been invited as <strong>${role}</strong>. Set your password to join the console.
        The link expires in 7 days.
      </p>
      <p style="margin:24px 0">
        <a href="${url}" style="background:#171717;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-size:14px">
          Accept invite
        </a>
      </p>
    </div>
  `;
}
