import pino from 'pino';
import path from 'path';
import fs from 'fs-extra';

class LoggerService {
  private logger: pino.Logger;
  private logDir: string;

  constructor() {
    this.logDir = path.resolve(process.cwd(), 'output/logs');
    fs.ensureDirSync(this.logDir);

    const logFile = path.join(this.logDir, `scraper-${new Date().toISOString().split('T')[0]}.log`);

    this.logger = pino({
      level: process.env.LOG_LEVEL || 'info',
      transport: {
        targets: [
          {
            target: 'pino-pretty',
            options: { colorize: true, translateTime: true },
            level: 'info'
          },
          {
            target: 'pino/file',
            options: { destination: logFile },
            level: 'debug'
          }
        ]
      },
      base: {
        pid: process.pid,
        hostname: process.env.HOSTNAME || 'localhost'
      }
    });
  }

  info(message: string, data?: any): void {
    this.logger.info(data || {}, message);
  }

  error(message: string, error?: Error, data?: any): void {
    this.logger.error({
      ...data,
      error: error?.message,
      stack: error?.stack
    }, message);
  }

  warn(message: string, data?: any): void {
    this.logger.warn(data || {}, message);
  }

  debug(message: string, data?: any): void {
    this.logger.debug(data || {}, message);
  }

  child(bindings: Record<string, any>): LoggerService {
    const childLogger = this.logger.child(bindings);
    const newService = new LoggerService();
    newService.logger = childLogger;
    return newService;
  }

  startTimer(): () => void {
    const start = Date.now();
    return () => {
      const duration = Date.now() - start;
      this.info(`Operation completed in ${duration}ms`);
    };
  }
}

export const logger = new LoggerService();