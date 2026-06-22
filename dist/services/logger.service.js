"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const pino_1 = __importDefault(require("pino"));
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
class LoggerService {
    constructor() {
        this.logDir = path_1.default.resolve(process.cwd(), 'output/logs');
        fs_extra_1.default.ensureDirSync(this.logDir);
        const logFile = path_1.default.join(this.logDir, `scraper-${new Date().toISOString().split('T')[0]}.log`);
        this.logger = (0, pino_1.default)({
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
    info(message, data) {
        this.logger.info(data || {}, message);
    }
    error(message, error, data) {
        this.logger.error({
            ...data,
            error: error?.message,
            stack: error?.stack
        }, message);
    }
    warn(message, data) {
        this.logger.warn(data || {}, message);
    }
    debug(message, data) {
        this.logger.debug(data || {}, message);
    }
    child(bindings) {
        const childLogger = this.logger.child(bindings);
        const newService = new LoggerService();
        newService.logger = childLogger;
        return newService;
    }
    startTimer() {
        const start = Date.now();
        return () => {
            const duration = Date.now() - start;
            this.info(`Operation completed in ${duration}ms`);
        };
    }
}
exports.logger = new LoggerService();
//# sourceMappingURL=logger.service.js.map