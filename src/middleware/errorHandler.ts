import { NextFunction, Request, Response } from 'express';

export class ApiError extends Error {
  public statusCode: number;
  public details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const isApiError = err instanceof ApiError;
  const status = isApiError ? err.statusCode : 500;
  const message = isApiError ? err.message : 'Internal Server Error';

  // eslint-disable-next-line no-console
  if (!isApiError) console.error(err);

  res.status(status).json({
    error: {
      message,
      ...(isApiError && err.details ? { details: err.details } : {}),
    },
  });
};


