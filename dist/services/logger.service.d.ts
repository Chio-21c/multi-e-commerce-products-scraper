declare class LoggerService {
    private logger;
    private logDir;
    constructor();
    info(message: string, data?: any): void;
    error(message: string, error?: Error, data?: any): void;
    warn(message: string, data?: any): void;
    debug(message: string, data?: any): void;
    child(bindings: Record<string, any>): LoggerService;
    startTimer(): () => void;
}
export declare const logger: LoggerService;
export {};
//# sourceMappingURL=logger.service.d.ts.map