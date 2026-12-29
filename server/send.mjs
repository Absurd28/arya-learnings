// Sends the verification codes. Settings come from .env (see .env.example).
import nodemailer from 'nodemailer';
const e = process.env, live = () => e.NODE_ENV === 'production';
export const delivery = () => ({ email: !!(e.BREVO_KEY && e.MAIL_FROM || e.SMTP_HOST) });
let mailer;
export async function sendEmail(to, code, why) {
  const subject = `${code} is your Arya Learnings code`, text = `${code} is your code to ${why}. It works for 10 minutes.\n\nIf you did not ask for this, ignore this email.`;
  // Without a mail service, a development copy prints the code in the terminal. A live copy refuses.
  if (!delivery().email) { if (live()) throw new Error('No email service is set up'); console.log(`\n[Arya Learnings] email code for ${to}: ${code}\n`); return; }
  if (e.BREVO_KEY && e.MAIL_FROM) {
    // Brevo works over HTTPS, so it also works on hosts that block the usual email ports.
    const r = await fetch(e.BREVO_URL || 'https://api.brevo.com/v3/smtp/email', { method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'api-key': e.BREVO_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ sender: { name: 'Arya Learnings', email: e.MAIL_FROM }, to: [{ email: to }], subject, textContent: text, htmlContent: `<p style="font-size:28px;letter-spacing:4px"><b>${code}</b></p><p>This is your Arya Learnings code to ${why}. It works for 10 minutes.</p><p>If you did not ask for this, ignore this email.</p>` }) });
    if (!r.ok) throw new Error(`Brevo answered ${r.status}: ${(await r.text()).slice(0, 300)}`); return;
  }
  mailer ??= nodemailer.createTransport({ host: e.SMTP_HOST, port: +(e.SMTP_PORT || 587), secure: +e.SMTP_PORT === 465, requireTLS: +e.SMTP_PORT !== 465, auth: e.SMTP_USER ? { user: e.SMTP_USER, pass: e.SMTP_PASS } : undefined });
  await mailer.sendMail({ from: e.MAIL_FROM || e.SMTP_USER, to, subject, text });
}
