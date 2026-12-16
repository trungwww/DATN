import nodemailer from 'nodemailer';

export interface SendMailResult {
  delivered: boolean;
  mode: 'smtp' | 'console';
}

function getSmtpConfig() {
  const host = (process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  const from = (process.env.SMTP_FROM || process.env.SMTP_USER || 'QuizAI <noreply@quizai.local>').trim();
  if (!host || !user || !pass) return null;
  return { host, port, user, pass, from, secure: port === 465 };
}

export function isSmtpConfigured(): boolean {
  return getSmtpConfig() !== null;
}

export async function sendPasswordResetCodeEmail(
  toEmail: string,
  code: string,
  expiresMinutes: number
): Promise<SendMailResult> {
  const subject = 'Mã đặt lại mật khẩu QuizAI';
  const text = [
    'Bạn vừa yêu cầu đặt lại mật khẩu QuizAI.',
    '',
    `Mã xác thực của bạn: ${code}`,
    `Mã có hiệu lực trong ${expiresMinutes} phút.`,
    '',
    'Nếu bạn không yêu cầu, hãy bỏ qua email này.',
  ].join('\n');
  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;line-height:1.5;color:#0f172a">
      <h2 style="margin:0 0 12px">Đặt lại mật khẩu QuizAI</h2>
      <p>Mã xác thực của bạn:</p>
      <p style="font-size:28px;font-weight:700;letter-spacing:4px;margin:16px 0">${code}</p>
      <p>Mã có hiệu lực trong <strong>${expiresMinutes} phút</strong>.</p>
      <p style="color:#64748b;font-size:13px">Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
    </div>
  `;

  const smtp = getSmtpConfig();
  if (!smtp) {
    const isProd = process.env.NODE_ENV === 'production';
    if (isProd) {
      console.error(
        `[QuizAI][mail] SMTP chưa cấu hình — không gửi được mã reset cho ${toEmail}`
      );
    } else {
      // Local/dev only: help developers test without SMTP. Never log the code in production.
      console.info(
        `[QuizAI][mail] SMTP chưa cấu hình — mã reset cho ${toEmail}: ${code} (hết hạn sau ${expiresMinutes} phút)`
      );
    }
    return { delivered: false, mode: 'console' };
  }

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: { user: smtp.user, pass: smtp.pass },
  });

  await transporter.sendMail({
    from: smtp.from,
    to: toEmail,
    subject,
    text,
    html,
  });

  return { delivered: true, mode: 'smtp' };
}
