// services/mail.service.ts
import nodemailer from 'nodemailer';
import env from '../config/env.js';

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
});

const CODE_TTL_MINUTES = 10;

function buildVerificationHtml(code: string) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Code de vérification</title>
</head>
<body style="margin:0;padding:0;background-color:#f2f3f5;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f2f3f5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="480" cellspacing="0" cellpadding="0" style="max-width:480px;width:100%;background-color:#ffffff;border-radius:8px;overflow:hidden;">
          <tr>
            <td style="background-color:#5865f2;padding:24px;text-align:center;">
              <h1 style="margin:0;font-size:20px;color:#ffffff;">Vérification Discord</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 24px;color:#2e3338;font-size:15px;line-height:22px;">
              <p style="margin:0 0 16px;">Bonjour,</p>
              <p style="margin:0 0 24px;">Voici ton code de vérification pour accéder au serveur Discord :</p>
              <div style="text-align:center;margin:0 0 24px;">
                <span style="display:inline-block;background-color:#f2f3f5;border-radius:8px;padding:16px 28px;font-size:32px;font-weight:bold;letter-spacing:8px;color:#5865f2;font-family:'Courier New',monospace;">${code}</span>
              </div>
              <p style="margin:0 0 8px;">Ce code est valable <strong>${CODE_TTL_MINUTES} minutes</strong>.</p>
              <p style="margin:0;color:#6b7280;font-size:13px;">Si tu n'es pas à l'origine de cette demande, ignore simplement ce mail. Ne partage jamais ce code.</p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f9fafb;padding:16px 24px;text-align:center;color:#9ca3af;font-size:12px;">
              Ce message est automatique, merci de ne pas y répondre.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function sendVerificationMail(to: string, code: string) {
  return transporter.sendMail({
    from: env.SMTP_FROM,
    to,
    subject: 'Ton code de vérification Discord',
    text: `Ton code de vérification est : ${code}\nIl expire dans ${CODE_TTL_MINUTES} minutes.`,
    html: buildVerificationHtml(code),
  });
}
