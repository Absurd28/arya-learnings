// Sends the verification codes. Settings come from .env (see .env.example).
import nodemailer from 'nodemailer';
const e = process.env, live = () => e.NODE_ENV === 'production';
export const delivery = () => ({ email: !!e.SMTP_HOST });
/** Without a mail service, a development copy prints the code in the terminal. A live copy refuses. */
function local(kind, to, code) { if (live()) throw new Error(`No ${kind} service is set up`); console.log(`\n[Arya Learnings] ${kind} code for ${to}: ${code}\n`); }
let mailer;
export async function sendEmail(to, code, why) {
  if (!delivery().email) return local('email', to, code);
  mailer ??= nodemailer.createTransport({ host: e.SMTP_HOST, port: +(e.SMTP_PORT || 587), secure: +e.SMTP_PORT === 465, requireTLS: +e.SMTP_PORT !== 465, auth: e.SMTP_USER ? { user: e.SMTP_USER, pass: e.SMTP_PASS } : undefined });
  await mailer.sendMail({ from: e.MAIL_FROM || e.SMTP_USER, to, subject: `${code} is your Arya Learnings code`, text: `${code} is your code to ${why}. It works for 10 minutes.\n\nIf you did not ask for this, ignore this email.` });
}
