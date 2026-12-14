import { HttpError } from 'http-errors';

export const errorHandler = (err, req, res, next) => {
  const status = err instanceof HttpError ? err.status : 500;

  let message = err.message;
  if (!message) {
    message = err instanceof HttpError ? err.name : 'Internal Server Error';
  }

  res.status(status).json({
    message,
  });
};
