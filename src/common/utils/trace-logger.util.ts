import { Logger } from '@nestjs/common';

import { getTraceId } from '@app/common/utils/trace-id.util';

export class TraceLogger extends Logger {
  private prependTraceId(message: string | object): string {
    const traceId = getTraceId();
    const formattedMessage =
      typeof message === 'object' ? JSON.stringify(message) : String(message);

    if (traceId) {
      return `\x1b[90m[${traceId}]\x1b[0m ${formattedMessage}`;
    }
    return formattedMessage;
  }

  logInitialization(serviceName: string): void {
    super.log(`${serviceName} has been initialized.`);
  }

  // LOG 레벨 - 오버로드 지원
  log(message: string): void;
  log(message: string, context: string): void;
  log(message: string, meta: Record<string, any>): void;
  log(message: string, metaOrContext?: Record<string, any> | string): void {
    if (typeof metaOrContext === 'string') {
      super.log(this.prependTraceId(message), metaOrContext);
    } else if (metaOrContext && typeof metaOrContext === 'object') {
      const formattedMeta = JSON.stringify(metaOrContext, null, 2);
      super.log(
        `${this.prependTraceId(message)}\n\x1b[90m${formattedMeta}\x1b[0m`,
      );
    } else {
      super.log(this.prependTraceId(message));
    }
  }

  // INFO 레벨 (log와 동일한 동작)
  info(message: string): void;
  info(message: string, meta: Record<string, any>): void;
  info(message: string, meta?: Record<string, any>): void {
    if (meta && typeof meta === 'object') {
      const formattedMeta = JSON.stringify(meta, null, 2);
      super.log(
        `${this.prependTraceId(message)}\n\x1b[90m${formattedMeta}\x1b[0m`,
      );
    } else {
      super.log(this.prependTraceId(message));
    }
  }

  error(message: string): void;
  error(message: string, trace: string | undefined): void;
  error(message: string, meta: Record<string, any>): void;
  error(
    message: string,
    meta: Record<string, any>,
    trace: string | undefined,
  ): void;
  error(
    message: string,
    metaOrTrace?: Record<string, any> | string,
    trace?: string,
  ): void {
    if (typeof metaOrTrace === 'string') {
      super.error(this.prependTraceId(message), metaOrTrace);
    } else if (metaOrTrace && typeof metaOrTrace === 'object') {
      const formattedMeta = JSON.stringify(metaOrTrace, null, 2);
      super.error(
        `${this.prependTraceId(message)}\n\x1b[90m${formattedMeta}\x1b[0m`,
        trace,
      );
    } else {
      super.error(this.prependTraceId(message));
    }
  }

  warn(message: string): void;
  warn(message: string, context: string): void;
  warn(message: string, meta: Record<string, any>): void;
  warn(message: string, metaOrContext?: Record<string, any> | string): void {
    if (typeof metaOrContext === 'string') {
      super.warn(this.prependTraceId(message), metaOrContext);
    } else if (metaOrContext && typeof metaOrContext === 'object') {
      const formattedMeta = JSON.stringify(metaOrContext, null, 2);
      super.warn(
        `${this.prependTraceId(message)}\n\x1b[90m${formattedMeta}\x1b[0m`,
      );
    } else {
      super.warn(this.prependTraceId(message));
    }
  }

  debug(message: string): void;
  debug(message: string, context: string): void;
  debug(message: string, meta: Record<string, any>): void;
  debug(message: string, metaOrContext?: Record<string, any> | string): void {
    if (typeof metaOrContext === 'string') {
      super.debug(this.prependTraceId(message), metaOrContext);
    } else if (metaOrContext && typeof metaOrContext === 'object') {
      const formattedMeta = JSON.stringify(metaOrContext, null, 2);
      super.debug(
        `${this.prependTraceId(message)}\n\x1b[90m${formattedMeta}\x1b[0m`,
      );
    } else {
      super.debug(this.prependTraceId(message));
    }
  }

  verbose(message: string): void;
  verbose(message: string, context: string): void;
  verbose(message: string, meta: Record<string, any>): void;
  verbose(message: string, metaOrContext?: Record<string, any> | string): void {
    if (typeof metaOrContext === 'string') {
      super.verbose(this.prependTraceId(message), metaOrContext);
    } else if (metaOrContext && typeof metaOrContext === 'object') {
      const formattedMeta = JSON.stringify(metaOrContext, null, 2);
      super.verbose(
        `${this.prependTraceId(message)}\n\x1b[90m${formattedMeta}\x1b[0m`,
      );
    } else {
      super.verbose(this.prependTraceId(message));
    }
  }

  // 현재 traceId 확인용 헬퍼 메서드
  getCurrentTraceId(): string | undefined {
    return getTraceId();
  }
}
