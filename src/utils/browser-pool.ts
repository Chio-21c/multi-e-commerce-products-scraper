import { Browser, chromium } from 'playwright';
import { config } from '../config';
import { logger } from '../services/logger.service';

export class BrowserPool {
  private browsers: Browser[] = [];
  private currentIndex = 0;

  async getBrowser(): Promise<Browser> {
    if (this.browsers.length === 0) {
      await this.initializePool();
    }

    const browser = this.browsers[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.browsers.length;
    return browser;
  }

  private async initializePool(): Promise<void> {
    const poolSize = Math.min(config.concurrency, 4);
    logger.info(`Initializing browser pool with ${poolSize} browsers`);

    for (let i = 0; i < poolSize; i++) {
      const browser = await chromium.launch({
        headless: config.headless,
        args: ['--disable-blink-features=AutomationControlled']
      });
      this.browsers.push(browser);
    }
  }

  async closeAll(): Promise<void> {
    for (const browser of this.browsers) {
      await browser.close();
    }
    this.browsers = [];
  }
}