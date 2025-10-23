import { Request, Response } from 'express';
import { ContactService } from '../services/contactService';

const svc = new ContactService();

export async function contact(req: Request, res: Response): Promise<void> {
  const { name, email, message } = req.body;
  await svc.sendContact(name, email, message);
  res.status(202).json({ ok: true });
}


