"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScraperService = void 0;
const jumia_scraper_1 = require("../scrapers/jumia.scraper");
const killimall_scraper_1 = require("../scrapers/killimall.scraper");
const logger_service_1 = require("./logger.service");
const config_1 = require("../config");
const helpers_1 = require("../utils/helpers");
const validators_1 = require("../utils/validators");
class ScraperService {
    constructor() {
        this.scrapers = new Map();
        this.isInitialized = false;
        // Initialize scrapers
        this.scrapers.set('jumia', new jumia_scraper_1.JumiaScraper());
        this.scrapers.set('kilimall', new killimall_scraper_1.KilimallScraper());
    }
    async initializeAll() {
        if (this.isInitialized) {
            logger_service_1.logger.warn('Scrapers already initialized');
            return;
        }
        for (const [name, scraper] of this.scrapers) {
            try {
                await scraper.initialize();
                logger_service_1.logger.info(`Initialized scraper for ${name}`);
            }
            catch (error) {
                logger_service_1.logger.error(`Failed to initialize scraper for ${name}`, error);
                throw error;
            }
        }
        this.isInitialized = true;
    }
    async scrapeSite(site) {
        if (!this.isInitialized) {
            throw new Error('Scrapers not initialized. Call initializeAll() first.');
        }
        // Validate site configuration
        if (!validators_1.Validators.validateSiteConfig(site)) {
            throw new Error(`Invalid site configuration for ${site.name}`);
        }
        const results = [];
        const scraper = this.scrapers.get(site.id);
        if (!scraper) {
            throw new Error(`No scraper found for site: ${site.id}`);
        }
        for (const category of site.categories) {
            const result = await this.scrapeCategoryWithRetry(scraper, site, category);
            // Validate and sanitize products
            if (result.success && result.products.length > 0) {
                result.products = validators_1.Validators.validateProducts(result.products);
                result.products = result.products.map(p => validators_1.Validators.sanitizeProduct(p));
            }
            results.push(result);
        }
        return results;
    }
    async scrapeCategoryWithRetry(scraper, site, category) {
        const startTime = new Date().toISOString();
        let retries = 0;
        let products = [];
        let pagesScraped = 0;
        let success = false;
        let error;
        while (retries < config_1.config.maxRetries && !success) {
            try {
                logger_service_1.logger.info(`Scraping ${site.name} - ${category.name} (Attempt ${retries + 1}/${config_1.config.maxRetries})`);
                const pageProducts = await scraper.scrapeCategory(category);
                products = pageProducts;
                pagesScraped = 1; // Base scraper handles multiple pages internally
                success = true;
                logger_service_1.logger.info(`Successfully scraped ${products.length} products from ${site.name} - ${category.name}`);
            }
            catch (err) {
                retries++;
                error = err.message;
                logger_service_1.logger.error(`Failed to scrape ${site.name} - ${category.name}`, err);
                if (retries < config_1.config.maxRetries) {
                    const delayTime = Math.pow(2, retries) * 1000;
                    logger_service_1.logger.info(`Retrying in ${delayTime}ms...`);
                    await (0, helpers_1.delay)(delayTime);
                }
            }
        }
        return {
            site: site.name,
            category: category.name,
            products,
            pagesScraped,
            startTime,
            endTime: new Date().toISOString(),
            success,
            error: success ? undefined : error
        };
    }
    async scrapeAllSites(sites) {
        const allResults = [];
        for (const site of sites) {
            try {
                const results = await this.scrapeSite(site);
                allResults.push(...results);
            }
            catch (error) {
                logger_service_1.logger.error(`Failed to scrape site ${site.name}`, error);
            }
        }
        return allResults;
    }
    async closeAll() {
        for (const [name, scraper] of this.scrapers) {
            try {
                await scraper.close();
                logger_service_1.logger.info(`Closed scraper for ${name}`);
            }
            catch (error) {
                logger_service_1.logger.error(`Error closing scraper for ${name}`, error);
            }
        }
        this.isInitialized = false;
    }
    getScraper(siteId) {
        return this.scrapers.get(siteId);
    }
}
exports.ScraperService = ScraperService;
//# sourceMappingURL=scraper.service.js.map