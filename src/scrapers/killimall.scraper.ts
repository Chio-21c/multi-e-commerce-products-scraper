import { BaseScraper } from './base.scraper';
import { Category, Product } from '../types';
import { SITES } from '../config/site.config';

export class KilimallScraper extends BaseScraper {
  constructor() {
    const siteConfig = SITES.find(s => s.id === 'kilimall');
    if (!siteConfig) throw new Error('Kilimall site configuration not found');
    super(siteConfig);
  }

  protected async scrapeCurrentPage(category: Category): Promise<Product[]> {
    if (!this.page) return [];

    await this.page.waitForSelector(this.siteConfig.selectors.productCard, { timeout: 15000 }).catch(() => {});
    await this.scrollToLoad();

    const productCards = await this.page.locator(this.siteConfig.selectors.productCard).all();
    const products: Product[] = [];

    for (const card of productCards) {
      try {
        const product = await this.extractProductData(card, category.name, this.siteConfig.selectors);
        if (product) {
          products.push(product);
        }
      } catch (error) {
        continue;
      }
    }

    return products;
  }
}