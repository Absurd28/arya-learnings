// Sends the verification codes. Settings come from .env (see .env.example).
import nodemailer from 'nodemailer';
const e = process.env, live = () => e.NODE_ENV === 'production';
export const delivery = () => ({ email: !!e.SMTP_HOST, sms: !!(e.TWILIO_SID && e.TWILIO_TOKEN && e.TWILIO_FROM) || !!(e.MSG91_KEY && e.MSG91_TEMPLATE) });
/** Without a mail or SMS service, a development copy prints the code in the terminal. A live copy refuses. */
function local(kind, to, code) { if (live()) throw new Error(`No ${kind} service is set up`); console.log(`\n[Arya Learnings] ${kind} code for ${to}: ${code}\n`); }
let mailer;
export async function sendEmail(to, code, why) {
  if (!delivery().email) return local('email', to, code);
  mailer ??= nodemailer.createTransport({ host: e.SMTP_HOST, port: +(e.SMTP_PORT || 587), secure: +e.SMTP_PORT === 465, requireTLS: +e.SMTP_PORT !== 465, auth: e.SMTP_USER ? { user: e.SMTP_USER, pass: e.SMTP_PASS } : undefined });
  await mailer.sendMail({ from: e.MAIL_FROM || e.SMTP_USER, to, subject: `${code} is your Arya Learnings code`, text: `${code} is your code to ${why}. It works for 10 minutes.\n\nIf you did not ask for this, ignore this email.` });
}
export async function sendSms(to, code) {
  if (!delivery().sms) return local('phone', to, code);
  const signal = AbortSignal.timeout(15000);
  const r = e.TWILIO_SID
    ? await fetch(`https://api.twilio.com/2010-04-01/Accounts/${e.TWILIO_SID}/Messages.json`, { method: 'POST', signal, headers: { authorization: 'Basic ' + Buffer.from(`${e.TWILIO_SID}:${e.TWILIO_TOKEN}`).toString('base64') }, body: new URLSearchParams({ To: to, From: e.TWILIO_FROM, Body: `${code} is your Arya Learnings code. It works for 10 minutes.` }) })
    : await fetch('https://control.msg91.com/api/v5/flow', { method: 'POST', signal, headers: { authkey: e.MSG91_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ template_id: e.MSG91_TEMPLATE, recipients: [{ mobiles: to.slice(1), otp: code }] }) });
  const body = await r.text(); if (!r.ok || /"type"\s*:\s*"error"/.test(body)) throw new Error(`SMS service answered ${r.status}`);
}
