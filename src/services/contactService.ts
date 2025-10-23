import { sendEmail } from '../utils/email';

export class ContactService {
  async sendContact(name: string, email: string, message: string): Promise<void> {
    const admin = process.env.SMTP_USER || 'admin@phantasm.local';
    await sendEmail({
      to: admin,
      subject: `Contact from ${name}`,
      html: `<p>From: ${name} (${email})</p><p>${message}</p>`,
    });
  }
}


