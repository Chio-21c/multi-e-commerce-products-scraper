"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseScraper = void 0;
const playwright_1 = require("playwright");
const logger_service_1 = require("../services/logger.service");
const config_1 = require("../config");
const helpers_1 = require("../utils/helpers");
class BaseScraper {
    constructor(siteConfig) {
        this.browser = null;
        this.page = null;
        this.siteConfig = siteConfig;
    }
    async initialize() {
        this.browser = await playwright_1.chromium.launch({
            headless: config_1.config.headless,
            args: ['--disable-blink-features=AutomationControlled']
        });
        const context = await this.browser.newContext({
            viewport: { width: 1920, height: 1080 },
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        });
        this.page = await context.newPage();
        await this.page.route('**/*', (route) => {
            const resourceType = route.request().resourceType();
            if (['image', 'font', 'media'].includes(resourceType)) {
                route.abort();
            }
            else {
                route.continue();
            }
        });
    }
    async scrapeCategory(category) {
        const products = [];
        let hasNextPage = true;
        let pageCount = 0;
        try {
            await this.navigateToCategory(category.url);
            await this.handlePopups();
            while (hasNextPage && pageCount < 10) {
                const pageProducts = await this.scrapeCurrentPage(category);
                products.push(...pageProducts);
                pageCount++;
                logger_service_1.logger.info(`Scraped page ${pageCount} of ${this.siteConfig.name} - ${category.name}, found ${pageProducts.length} products`);
                hasNextPage = await this.goToNextPage();
                if (hasNextPage) {
                    await (0, helpers_1.delay)(2000);
                    await this.page.waitForLoadState('networkidle');
                }
            }
        }
        catch (error) {
            logger_service_1.logger.error(`Failed to scrape ${this.siteConfig.name} - ${category.name}`, error);
        }
        return products;
    }
    async navigateToCategory(url) {
        if (!this.page)
            throw new Error('Page not initialized');
        await this.page.goto(url, {
            waitUntil: 'networkidle',
            timeout: config_1.config.requestTimeout
        });
    }
    async handlePopups() {
        if (!this.page)
            return;
        try {
            const cookieBtn = this.page.locator(this.siteConfig.selectors.cookieAccept);
            if (await cookieBtn.isVisible().catch(() => false)) {
                await cookieBtn.click();
                await (0, helpers_1.delay)(1000);
            }
            const closePopupBtn = this.page.locator(this.siteConfig.selectors.closePopup);
            if (await closePopupBtn.isVisible().catch(() => false)) {
                await closePopupBtn.click();
                await (0, helpers_1.delay)(1000);
            }
        }
        catch (error) {
            logger_service_1.logger.warn(`Error handling popups for ${this.siteConfig.name}`, { error: error.message });
        }
    }
    async goToNextPage() {
        if (!this.page)
            return false;
        try {
            const nextButton = this.page.locator(this.siteConfig.selectors.nextPage);
            if (await nextButton.isVisible()) {
                await nextButton.click();
                await this.page.waitForLoadState('networkidle');
                return true;
            }
            return false;
        }
        catch {
            return false;
        }
    }
    async scrollToLoad() {
        if (!this.page)
            return;
        for (let i = 0; i < config_1.config.scrollCount; i++) {
            await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
            await (0, helpers_1.delay)(1000);
        }
    }
    async extractProductData(card, category, selectors) {
        try {
            let name = 'N/A';
            if (await card.locator(selectors.name).count()) {
                name = await card.locator(selectors.name).innerText();
            }
            if (name === 'N/A')
                return null;
            let currentPrice = 'N/A';
            if (await card.locator(selectors.currentPrice).count()) {
                currentPrice = await card.locator(selectors.currentPrice).innerText();
            }
            let oldPrice;
            if (await card.locator(selectors.oldPrice).count()) {
                oldPrice = await card.locator(selectors.oldPrice).innerText();
            }
            let discountPercentage;
            if (await card.locator(selectors.discount).count()) {
                discountPercentage = await card.locator(selectors.discount).innerText();
            }
            let rating;
            if (await card.locator(selectors.rating).count()) {
                rating = await card.locator(selectors.rating).innerText();
            }
            let reviews;
            if (await card.locator(selectors.reviews).count()) {
                reviews = await card.locator(selectors.reviews).innerText();
            }
            let availability = 'Unknown';
            if (await card.locator(selectors.availability).count()) {
                const stockText = await card.locator(selectors.availability).innerText();
                if (stockText.toLowerCase().includes('out of stock')) {
                    availability = 'Out of Stock';
                }
                else if (stockText.toLowerCase().includes('limited')) {
                    availability = 'Limited Stock';
                }
                else {
                    availability = 'In Stock';
                }
            }
            else {
                availability = 'In Stock';
            }
            let productUrl = '';
            if (await card.locator('a').first().count()) {
                const href = await card.locator('a').first().getAttribute('href');
                if (href) {
                    productUrl = href.startsWith('http') ? href : `${this.siteConfig.baseUrl}${href}`;
                }
            }
            let imageUrl = '';
            if (await card.locator('img').first().count()) {
                imageUrl = await card.locator('img').first().getAttribute('data-src') ||
                    await card.locator('img').first().getAttribute('src') || '';
            }
            return {
                id: (0, helpers_1.generateId)(productUrl || name),
                name: (0, helpers_1.cleanText)(name),
                currentPrice: (0, helpers_1.cleanText)(currentPrice),
                oldPrice: oldPrice ? (0, helpers_1.cleanText)(oldPrice) : undefined,
                discountPercentage: discountPercentage ? (0, helpers_1.cleanText)(discountPercentage) : undefined,
                rating: rating || 'No rating',
                reviews: reviews ? (0, helpers_1.cleanText)(reviews) : undefined,
                availability,
                category: category,
                site: this.siteConfig.name,
                productUrl: productUrl || '',
                imageUrl: imageUrl || '',
                scrapedAt: new Date().toISOString()
            };
        }
        catch (error) {
            return null;
        }
    }
    async close() {
        if (this.browser) {
            await this.browser.close();
        }
    }
}
exports.BaseScraper = BaseScraper;
//# sourceMappingURL=base.scraper.js.map