import { BaseScraper } from './base.scraper';
import { Category, Product } from '../types';
export declare class KilimallScraper extends BaseScraper {
    constructor();
    protected scrapeCurrentPage(category: Category): Promise<Product[]>;
}
//# sourceMappingURL=killimall.scraper.d.ts.map