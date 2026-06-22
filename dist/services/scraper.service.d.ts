import { BaseScraper } from '../scrapers/base.scraper';
import { SiteConfig, ScrapingResult } from '../types';
export declare class ScraperService {
    private scrapers;
    private isInitialized;
    constructor();
    initializeAll(): Promise<void>;
    scrapeSite(site: SiteConfig): Promise<ScrapingResult[]>;
    private scrapeCategoryWithRetry;
    scrapeAllSites(sites: SiteConfig[]): Promise<ScrapingResult[]>;
    closeAll(): Promise<void>;
    getScraper(siteId: string): BaseScraper | undefined;
}
//# sourceMappingURL=scraper.service.d.ts.map