import nodemailer from 'nodemailer';

export function createMailer(smtp, notifyEmail) {
  const enabled = Boolean(smtp.host && smtp.user && smtp.pass && notifyEmail);
  const transporter = enabled
    ? nodemailer.createTransport({
        host: smtp.host, port: smtp.port, secure: smtp.port === 465,
        auth: { user: smtp.user, pass: smtp.pass },
      })
    : null;

  return {
    enabled,
    async sendContactNotification(msg) {
      if (!enabled) return;
      const lines = [
        `New ${msg.type.replace('_', ' ')} from the website`,
        '',
        `Name: ${msg.name}`,
        `Email: ${msg.email}`,
        `Phone: ${msg.phone || 'not given'}`,
        msg.productName ? `Product: ${msg.productName}` : null,
        `Subject: ${msg.subject}`,
        '',
        msg.message,
      ].filter((l) => l !== null);
      await transporter.sendMail({
        from: smtp.from, to: notifyEmail, replyTo: msg.email,
        subject: `[DeMenta website] ${msg.subject}`, text: lines.join('\n'),
      });
    },
  };
}
