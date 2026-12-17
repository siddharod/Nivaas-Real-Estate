import nodemailer, { type Transporter } from 'nodemailer';
import { env } from './env.js';

let cachedTransporter: Transporter | null = null;

export function getMailTransporter(): Transporter {
  if (cachedTransporter) {
    return cachedTransporter;
  }

  if (env.hasSmtpConfig && !env.isTest) {
    cachedTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  } else {
    // Fallback stream/json transport when SMTP credentials are not configured
    cachedTransporter = nodemailer.createTransport({
      jsonTransport: true,
    });
  }

  return cachedTransporter;
}

export function resetMailTransporter(): void {
  cachedTransporter = null;
}
