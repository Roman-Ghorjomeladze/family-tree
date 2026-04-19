import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TraceIdMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const traceId = (req.headers['x-trace-id'] as string) || uuidv4();
    req.traceId = traceId;
    res.setHeader('x-trace-id', traceId);

    this.logger.log(`[${traceId}] --> ${req.method} ${req.originalUrl}`);

    next();
  }
}
