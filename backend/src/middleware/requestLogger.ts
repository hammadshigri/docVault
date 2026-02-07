import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const start = Date.now();

  logger.info(`→ ${req.method} ${req.path}`, {
    query: Object.keys(req.query).length > 0 ? req.query : undefined,
    ip: req.ip,
  });

  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;
    
    const logFn = statusCode >= 400 ? logger.warn.bind(logger) : logger.info.bind(logger);
    
    logFn(`← ${req.method} ${req.path} ${statusCode}`, {
      duration: `${duration}ms`,
    });
  });

  next();
};
