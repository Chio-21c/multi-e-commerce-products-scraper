"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowserPool = void 0;
const playwright_1 = require("playwright");
const config_1 = require("../config");
const logger_service_1 = require("../services/logger.service");
class BrowserPool {
    constructor() {
        this.browsers = [];
        this.currentIndex = 0;
    }
    async getBrowser() {
        if (this.browsers.length === 0) {
            await this.initializePool();
        }
        const browser = this.browsers[this.currentIndex];
        this.currentIndex = (this.currentIndex + 1) % this.browsers.length;
        return browser;
    }
    async initializePool() {
        const poolSize = Math.min(config_1.config.concurrency, 4);
        logger_service_1.logger.info(`Initializing browser pool with ${poolSize} browsers`);
        for (let i = 0; i < poolSize; i++) {
            const browser = await playwright_1.chromium.launch({
                headless: config_1.config.headless,
                args: ['--disable-blink-features=AutomationControlled']
            });
            this.browsers.push(browser);
        }
    }
    async closeAll() {
        for (const browser of this.browsers) {
            await browser.close();
        }
        this.browsers = [];
    }
}
exports.BrowserPool = BrowserPool;
//# sourceMappingURL=browser-pool.js.map