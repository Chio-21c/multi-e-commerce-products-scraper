import { Page, Browser } from 'playwright';
import { SiteConfig, Product, Category } from '../types';
export declare abstract class BaseScraper {
    protected browser: Browser | null;
    protected page: Page | null;
    protected siteConfig: SiteConfig;
    constructor(siteConfig: SiteConfig);
    initialize(): Promise<void>;
    scrapeCategory(category: Category): Promise<Product[]>;
    protected abstract scrapeCurrentPage(category: Category): Promise<Product[]>;
    protected navigateToCategory(url: string): Promise<void>;
    protected handlePopups(): Promise<void>;
    protected goToNextPage(): Promise<boolean>;
    protected scrollToLoad(): Promise<void>;
    protected extractProductData(card: any, category: string, selectors: any): Promise<Product | null>;
    close(): Promise<void>;
}
//# sourceMappingURL=base.scraper.d.ts.map