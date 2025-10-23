import { NextFunction, Request, Response } from 'express';
import { Schema, ValidationOptions } from 'joi';
import { ApiError } from './errorHandler';

type Parts = 'body' | 'query' | 'params';

export const validate = (
  schema: Partial<Record<Parts, Schema>>,
  options?: ValidationOptions,
) => {
  const compiled = schema;
  return (req: Request, _res: Response, next: NextFunction): void => {
    for (const key of Object.keys(compiled) as Parts[]) {
      const sch = compiled[key];
      if (!sch) continue;
      const { error, value } = sch.validate((req as any)[key], options);
      if (error) {
        throw new ApiError(400, 'Validation error', error.details.map((d) => d.message));
      }
      (req as any)[key] = value;
    }
    next();
  };
};


