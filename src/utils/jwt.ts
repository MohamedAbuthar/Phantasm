import jwt, { Secret, SignOptions, StringValue } from 'jsonwebtoken';
import { UserRole } from '../types/enums';

export type TokenPayload = {
  id: string;
  type: 'user' | 'customer';
  role?: UserRole;
};

const secret: Secret = process.env.JWT_SECRET || 'change-me';
const rawExpires = process.env.JWT_EXPIRES_IN;
let expiresIn: number | StringValue | undefined;
if (!rawExpires) {
  expiresIn = '1d';
} else if (/^\d+$/.test(rawExpires)) {
  expiresIn = Number(rawExpires);
} else {
  expiresIn = rawExpires as StringValue;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, secret, { expiresIn });
}


