import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

type EmailType = 'application_received' | 'shortlisted' | 'rejected' | 'selected';

function wrapEmail(title: string, body: string): string {
  return `<!DOCTYPE html><html><body style="font-family:Segoe UI,Arial,sans-serif;color:#1a1a1a;max-width:560px;margin:0 auto;padding:24px">
    <div style="border-bottom:3px solid #4f46e5;padding-bottom:12px;margin-bottom:20px">
      <strong style="font-size:18px">HireBridge</strong>
    </div>
    <h2 style="font-size:16px;margin:0 0 12px">${title}</h2>
    ${body}
    <p style="margin-top:24px;font-size:12px;color:#666">Automated message from HireBridge.</p>
  </body></html>`;
}

const templates: Record<EmailType, (ctx: Record<string, string>) => { subject: string; html: string }> = {
  application_received: (ctx) => ({
    subject: `Application received — ${ctx.jobTitle}`,
    html: wrapEmail(
      'Application confirmed',
      `<p>Hi ${ctx.name},</p>
       <p>Your application for <strong>${ctx.jobTitle}</strong> at <strong>${ctx.company}</strong> has been received.</p>
       <p>ATS score at submission: <strong>${ctx.atsScore}/10</strong>.</p>`
    ),
  }),
  shortlisted: (ctx) => ({
    subject: `Update: advancing — ${ctx.jobTitle}`,
    html: wrapEmail(
      'You are advancing',
      `<p>Hi ${ctx.name},</p>
       <p>You have moved to <strong>${ctx.stage}</strong> for <strong>${ctx.jobTitle}</strong> at ${ctx.company}.</p>`
    ),
  }),
  rejected: (ctx) => ({
    subject: `Application update — ${ctx.jobTitle}`,
    html: wrapEmail(
      'Application update',
      `<p>Hi ${ctx.name},</p>
       <p>Thank you for applying to <strong>${ctx.jobTitle}</strong> at ${ctx.company}. We will not be moving forward at this time.</p>`
    ),
  }),
  selected: (ctx) => ({
    subject: `Congratulations — ${ctx.jobTitle}`,
    html: wrapEmail(
      'Selected',
      `<p>Hi ${ctx.name},</p>
       <p>You have been <strong>selected</strong> for <strong>${ctx.jobTitle}</strong> at ${ctx.company}.</p>`
    ),
  }),
};

function getTransporter() {
  const host = process.env.SMTP_HOST?.trim();
  if (!host) return null;
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' }
      : undefined,
  });
}

export class EmailService {
  async send(type: EmailType, to: string, ctx: Record<string, string>): Promise<void> {
    const transporter = getTransporter();
    const from = process.env.SMTP_FROM || 'noreply@hirebridge.local';
    if (!transporter) {
      logger.debug('email_skipped_no_smtp', { type, to });
      return;
    }
    try {
      const { subject, html } = templates[type](ctx);
      await transporter.sendMail({ from, to, subject, html });
      logger.info('email_sent', { type, to });
    } catch (e) {
      logger.warn('email_send_failed', { type, to, err: e instanceof Error ? e.message : String(e) });
    }
  }
}

export default new EmailService();
