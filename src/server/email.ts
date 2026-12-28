// Sends email from Setlist's own Gmail account. All email goes through here.
import "server-only";

import nodemailer from "nodemailer";

import { requireEnv } from "@/server/env";

type Email = {
  to: string;
  subject: string;
  /** The sentence above the button. Goes into the HTML as is, like `label` and `note`: never put anything a user typed in these. */
  intro: string;
  button: { label: string; url: string };
  /** The small print below the button. */
  note: string;
};

export async function sendEmail({ to, subject, intro, button, note }: Email) {
  // Read when sending, not at startup, so the site still runs without the Gmail settings.
  const user = requireEnv("GMAIL_USER");
  const transport = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass: requireEnv("GMAIL_APP_PASSWORD") },
  });
  await transport.sendMail({
    from: { name: "Setlist", address: user },
    to,
    subject,
    // For email apps that don't show HTML.
    text: `${intro}\n\n${button.label}: ${button.url}\n\n${note}`,
    // Email apps ignore stylesheets, so every style is written on its element.
    // The plain background color is for apps that can't draw the gradient.
    html: `
<div style="max-width: 440px; margin: 0 auto; padding: 32px 24px; font-family: Helvetica, Arial, sans-serif; font-size: 16px; line-height: 1.5; text-align: center">
  <p style="margin: 0 0 24px; font-size: 28px; font-weight: bold">Setlist</p>
  <p style="margin: 0 0 24px">${intro}</p>
  <a href="${button.url.replaceAll("&", "&amp;").replaceAll('"', "&quot;")}" style="display: inline-block; padding: 12px 32px; border-radius: 999px; background-color: #a336b7; background-image: linear-gradient(135deg, #d43c98, #7b2fd6); color: #ffffff; font-weight: bold; text-decoration: none">${button.label}</a>
  <p style="margin: 24px 0 0; font-size: 13px; color: #767676">${note}</p>
</div>`,
  });
}
