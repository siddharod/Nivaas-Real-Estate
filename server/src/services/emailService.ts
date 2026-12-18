import { env } from '../config/env.js';
import { getMailTransporter } from '../config/mailer.js';
import {
  buildAppointmentEmail,
  buildListingStatusEmail,
  buildPasswordResetEmail,
  buildSavedSearchAlertEmail,
  buildVerificationStatusEmail,
  buildWelcomeEmail,
} from '../templates/emailTemplates.js';

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export async function sendEmail(input: SendEmailInput): Promise<void> {
  const transporter = getMailTransporter();

  const info = await transporter.sendMail({
    from: env.EMAIL_FROM,
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
  });

  if (!env.hasSmtpConfig && !env.isTest) {
    console.info(`[Nivaas Mailer (dev fallback)] Email queued to ${input.to}: ${input.subject}`);
    if (info && 'message' in info) {
      // Keep log concise without leaking sensitive production tokens
      console.debug('[Nivaas Mailer Preview Ready]');
    }
  }
}

export async function sendWelcomeEmail(to: string, name: string, role: string): Promise<void> {
  const template = buildWelcomeEmail({
    name,
    role,
    dashboardUrl: `${env.CLIENT_URL}/dashboard`,
  });
  await sendEmail({ to, ...template });
}

export async function sendPasswordResetEmail(
  to: string,
  name: string,
  rawResetToken: string
): Promise<void> {
  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${encodeURIComponent(rawResetToken)}`;
  const template = buildPasswordResetEmail({
    name,
    resetUrl,
    expiresInMinutes: 30,
  });
  await sendEmail({ to, ...template });
}

export async function sendAppointmentNotificationEmail(params: {
  to: string;
  recipientName: string;
  propertyTitle: string;
  localityCity: string;
  scheduledDate: string;
  timeSlot: string;
  statusLabel: 'Requested' | 'Confirmed' | 'Cancelled';
  note?: string;
}): Promise<void> {
  const template = buildAppointmentEmail(params);
  await sendEmail({ to: params.to, ...template });
}

export async function sendListingStatusEmail(params: {
  to: string;
  ownerName: string;
  propertyTitle: string;
  status: string;
  moderationNotes?: string;
}): Promise<void> {
  const template = buildListingStatusEmail(params);
  await sendEmail({ to: params.to, ...template });
}

export async function sendVerificationStatusEmail(params: {
  to: string;
  ownerName: string;
  propertyTitle: string;
  verificationStatus: 'verified' | 'rejected';
  rejectionReason?: string;
}): Promise<void> {
  const template = buildVerificationStatusEmail(params);
  await sendEmail({ to: params.to, ...template });
}

export async function sendSavedSearchAlertEmail(params: {
  to: string;
  recipientName: string;
  searchName: string;
  propertyTitle: string;
  localityCity: string;
  priceFormatted: string;
  propertySlugOrId: string;
}): Promise<void> {
  const template = buildSavedSearchAlertEmail({
    recipientName: params.recipientName,
    searchName: params.searchName,
    propertyTitle: params.propertyTitle,
    localityCity: params.localityCity,
    priceFormatted: params.priceFormatted,
    propertyUrl: `${env.CLIENT_URL}/properties/${params.propertySlugOrId}`,
  });
  await sendEmail({ to: params.to, ...template });
}
