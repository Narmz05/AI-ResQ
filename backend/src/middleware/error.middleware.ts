import { Request, Response, NextFunction } from 'express';

export const errorMiddleware = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error('❌ Error:', err.message);

  // PostgreSQL unique violation (duplicate key)
  if ((err as any).code === '23505') {
    res.status(409).json({ error: 'Duplicate entry. This record already exists.' });
    return;
  }

  // PostgreSQL foreign key violation
  if ((err as any).code === '23503') {
    res.status(400).json({ error: 'Referenced record does not exist.' });
    return;
  }

  // PostgreSQL not-null violation
  if ((err as any).code === '23502') {
    res.status(400).json({ error: 'Missing required field.', details: err.message });
    return;
  }

  // PostgreSQL invalid input syntax (e.g. invalid UUID/integer)
  if ((err as any).code === '22P02') {
    res.status(400).json({ error: 'Invalid ID format' });
    return;
  }

  res.status(500).json({ error: 'Internal server error' });
};
