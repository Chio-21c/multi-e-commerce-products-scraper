import { BaseScraper } from '../scrapers/base.scraper';
import { JumiaScraper } from '../scrapers/jumia.scraper';
import { KilimallScraper } from '../scrapers/killimall.scraper';
import { SiteConfig, Product, Category, ScrapingResult } from '../types';
import { logger } from './logger.service';
import { config } from '../config';
import { delay } from '../utils/helpers';
import { Validators } from '../utils/validators';

export class ScraperService {
  private scrapers: Map<string, BaseScraper> = new Map();
  private isInitialized: boolean = false;

  constructor() {
    // Initialize scrapers
    this.scrapers.set('jumia', new JumiaScraper());
    this.scrapers.set('kilimall', new KilimallScraper());
  }

  async initializeAll(): Promise<void> {
    if (this.isInitialized) {
      logger.warn('Scrapers already initialized');
      return;
    }

    for (const [name, scraper] of this.scrapers) {
      try {
        await scraper.initialize();
        logger.info(`Initialized scraper for ${name}`);
      } catch (error) {
        logger.error(`Failed to initialize scraper for ${name}`, error as Error);
        throw error;
      }
    }
    this.isInitialized = true;
  }

  async scrapeSite(site: SiteConfig): Promise<ScrapingResult[]> {
    if (!this.isInitialized) {
      throw new Error('Scrapers not initialized. Call initializeAll() first.');
    }

    // Validate site configuration
    if (!Validators.validateSiteConfig(site)) {
      throw new Error(`Invalid site configuration for ${site.name}`);
    }

    const results: ScrapingResult[] = [];
    const scraper = this.scrapers.get(site.id);

    if (!scraper) {
      throw new Error(`No scraper found for site: ${site.id}`);
    }

    for (const category of site.categories) {
      const result = await this.scrapeCategoryWithRetry(scraper, site, category);
      
      // Validate and sanitize products
      if (result.success && result.products.length > 0) {
        result.products = Validators.validateProducts(result.products);
        result.products = result.products.map(p => Validators.sanitizeProduct(p));
      }
      
      results.push(result);
    }

    return results;
  }

  private async scrapeCategoryWithRetry(
    scraper: BaseScraper,
    site: SiteConfig,
    category: Category
  ): Promise<ScrapingResult> {
    const startTime = new Date().toISOString();
    let retries = 0;
    let products: Product[] = [];
    let pagesScraped = 0;
    let success = false;
    let error: string | undefined;

    while (retries < config.maxRetries && !success) {
      try {
        logger.info(`Scraping ${site.name} - ${category.name} (Attempt ${retries + 1}/${config.maxRetries})`);
        
        const pageProducts = await scraper.scrapeCategory(category);
        products = pageProducts;
        pagesScraped = 1; // Base scraper handles multiple pages internally
        success = true;

        logger.info(`Successfully scraped ${products.length} products from ${site.name} - ${category.name}`);
      } catch (err) {
        retries++;
        error = (err as Error).message;
        logger.error(`Failed to scrape ${site.name} - ${category.name}`, err as Error);
        
        if (retries < config.maxRetries) {
          const delayTime = Math.pow(2, retries) * 1000;
          logger.info(`Retrying in ${delayTime}ms...`);
          await delay(delayTime);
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

  async scrapeAllSites(sites: SiteConfig[]): Promise<ScrapingResult[]> {
    const allResults: ScrapingResult[] = [];
    
    for (const site of sites) {
      try {
        const results = await this.scrapeSite(site);
        allResults.push(...results);
      } catch (error) {
        logger.error(`Failed to scrape site ${site.name}`, error as Error);
      }
    }
    
    return allResults;
  }

  async closeAll(): Promise<void> {
    for (const [name, scraper] of this.scrapers) {
      try {
        await scraper.close();
        logger.info(`Closed scraper for ${name}`);
      } catch (error) {
        logger.error(`Error closing scraper for ${name}`, error as Error);
      }
    }
    this.isInitialized = false;
  }

  getScraper(siteId: string): BaseScraper | undefined {
    return this.scrapers.get(siteId);
  }
}