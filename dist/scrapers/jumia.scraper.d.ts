import { BaseScraper } from './base.scraper';
import { Category, Product } from '../types';
export declare class JumiaScraper extends BaseScraper {
    constructor();
    protected scrapeCurrentPage(category: Category): Promise<Product[]>;
}
//# sourceMappingURL=jumia.scraper.d.ts.map