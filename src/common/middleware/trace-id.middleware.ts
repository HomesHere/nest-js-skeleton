import { Injectable, NestMiddleware } from '@nestjs/common';

import { Request, Response, NextFunction } from 'express';

import {
  generateTraceId,
  traceStorage,
  TraceContext,
} from '@app/common/utils/trace-id.util';

@Injectable()
export class TraceIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const traceId = req.headers['x-trace-id'] || generateTraceId();

    req.headers['x-trace-id'] = traceId;

    res.setHeader('x-trace-id', traceId);

    traceStorage.run({ traceId: traceId } as TraceContext, () => {
      next();
    });
  }
}
