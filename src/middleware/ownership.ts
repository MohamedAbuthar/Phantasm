import { NextFunction, Request, Response } from 'express';
import { ApiError } from './errorHandler';

export const requireCustomerParamMatch = (paramName: string) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const param = String((req.params as any)[paramName]);
    if (!req.auth || req.auth.type !== 'customer' || req.auth.id !== param) {
      throw new ApiError(403, 'Forbidden');
    }
    next();
  };
};


