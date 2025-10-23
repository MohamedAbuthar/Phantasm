import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserRole } from '../types/enums';
import { ApiError } from './errorHandler';

export interface AuthPayload {
  id: string;
  type: 'user' | 'customer';
  role?: UserRole;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: AuthPayload;
    }
  }
}

const getTokenFromHeader = (req: Request): string | null => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const [scheme, token] = authHeader.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  return token;
};

export const requireAuth = (expectedType: 'user' | 'customer', roles?: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const token = getTokenFromHeader(req);
    if (!token) throw new ApiError(401, 'Unauthorized');

    try {
      const payload = jwt.verify(token, String(process.env.JWT_SECRET)) as AuthPayload;
      if (payload.type !== expectedType) throw new ApiError(403, 'Forbidden');
      if (roles && expectedType === 'user') {
        if (!payload.role || !roles.includes(payload.role)) throw new ApiError(403, 'Forbidden');
      }
      req.auth = payload;
      next();
    } catch {
      throw new ApiError(401, 'Invalid token');
    }
  };
};


