import { twilioClient } from "../config/twilio.js";
import { mailer } from "../config/mail.js";

export async function sendSms(to, body) {
  const client = twilioClient();
  const res = await client.messages.create({
    to, from: process.env.TWILIO_SMS_FROM, body
  });
  return res.sid;
}

export async function sendWhatsApp(toE164, body) {
  const client = twilioClient();
  const res = await client.messages.create({
    to: `whatsapp:${toE164.replace(/^whatsapp:/,'')}`,
    from: process.env.TWILIO_WHATSAPP_FROM,
    body
  });
  return res.sid;
}

export async function sendEmail(to, subject, html) {
  const { transport, from } = mailer();
  const info = await transport.sendMail({ from, to, subject, html });
  return info.messageId;
}
