"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KilimallScraper = void 0;
const base_scraper_1 = require("./base.scraper");
const site_config_1 = require("../config/site.config");
class KilimallScraper extends base_scraper_1.BaseScraper {
    constructor() {
        const siteConfig = site_config_1.SITES.find(s => s.id === 'kilimall');
        if (!siteConfig)
            throw new Error('Kilimall site configuration not found');
        super(siteConfig);
    }
    async scrapeCurrentPage(category) {
        if (!this.page)
            return [];
        await this.page.waitForSelector(this.siteConfig.selectors.productCard, { timeout: 15000 }).catch(() => { });
        await this.scrollToLoad();
        const productCards = await this.page.locator(this.siteConfig.selectors.productCard).all();
        const products = [];
        for (const card of productCards) {
            try {
                const product = await this.extractProductData(card, category.name, this.siteConfig.selectors);
                if (product) {
                    products.push(product);
                }
            }
            catch (error) {
                continue;
            }
        }
        return products;
    }
}
exports.KilimallScraper = KilimallScraper;
//# sourceMappingURL=killimall.scraper.js.map