import { Page, Browser, chromium } from 'playwright';
import { SiteConfig, Product, Category } from '../types';
import { logger } from '../services/logger.service';
import { config } from '../config';
import { delay, cleanText, generateId } from '../utils/helpers';
import * as fs from 'fs-extra';

export abstract class BaseScraper {
  protected browser: Browser | null = null;
  protected page: Page | null = null;
  protected siteConfig: SiteConfig;
  private debugDir: string;

  constructor(siteConfig: SiteConfig) {
    this.siteConfig = siteConfig;
    this.debugDir = './debug-output';
    fs.ensureDirSync(this.debugDir);
  }

  async initialize(): Promise<void> {
    this.browser = await chromium.launch({
      headless: config.headless,
      args: [
        '--disable-blink-features=AutomationControlled',
        '--disable-dev-shm-usage',
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-gpu',
        '--window-size=1920,1080',
        '--disable-web-security',
        '--disable-features=IsolateOrigins,site-per-process'
      ]
    });
    
    const context = await this.browser.newContext({
      viewport: { width: 1920, height: 1080 },
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      locale: 'en-US',
      timezoneId: 'Africa/Nairobi',
      extraHTTPHeaders: {
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      }
    });

    this.page = await context.newPage();

    // Set default timeouts
    this.page.setDefaultTimeout(config.requestTimeout);
    this.page.setDefaultNavigationTimeout(config.requestTimeout);

    // Block unnecessary resources but keep images for better rendering
    await this.page.route('**/*', (route) => {
      const resourceType = route.request().resourceType();
      if (['font', 'media'].includes(resourceType)) {
        route.abort();
      } else {
        route.continue();
      }
    });

    // Handle dialog boxes
    this.page.on('dialog', async dialog => {
      logger.warn(`Dialog detected: ${dialog.message()}`);
      await dialog.dismiss().catch(() => {});
    });

    // Log page errors
    this.page.on('pageerror', (error) => {
      logger.error(`Page error: ${error.message}`, error);
    });

    // Log console messages in debug mode
    if (process.env.LOG_LEVEL === 'debug') {
      this.page.on('console', (msg) => {
        logger.debug(`Browser console: ${msg.text()}`);
      });
    }
  }

  async scrapeCategory(category: Category): Promise<Product[]> {
    const products: Product[] = [];
    let hasNextPage = true;
    let pageCount = 0;
    let maxPages = parseInt(process.env.MAX_PAGES || '10', 10);

    try {
      logger.info(`Navigating to ${this.siteConfig.name} - ${category.url}`);
      await this.navigateToCategory(category.url);
      
      // Wait for page to load
      await this.page!.waitForLoadState('domcontentloaded', { timeout: 10000 });
      await this.handlePopups();

      // Debug page state
      await this.debugPage(`Initial load for ${category.name}`);

      // Wait for products with multiple selectors
      const found = await this.waitForProducts();
      if (!found) {
        logger.warn(`No product containers found on ${this.siteConfig.name} - ${category.name}`);
        // Try to scroll and wait again
        await this.scrollToLoad();
        await delay(3000);
        const retryFound = await this.waitForProducts();
        if (!retryFound) {
          logger.error(`Still no products found after scrolling on ${this.siteConfig.name} - ${category.name}`);
          await this.debugPage(`No products found for ${category.name}`);
          return [];
        }
      }

      while (hasNextPage && pageCount < maxPages) {
        // Scroll to load more products
        await this.scrollToLoad();
        
        const pageProducts = await this.scrapeCurrentPage(category);
        products.push(...pageProducts);
        pageCount++;

        logger.info(`Scraped page ${pageCount} of ${this.siteConfig.name} - ${category.name}, found ${pageProducts.length} products`);

        // If no products found on first page, break
        if (pageProducts.length === 0 && pageCount === 1) {
          logger.warn(`No products found on first page, checking page structure...`);
          await this.debugPage(`No products on first page for ${category.name}`);
          break;
        }

        hasNextPage = await this.goToNextPage();
        if (hasNextPage) {
          const delayTime = 2000 + Math.random() * 2000;
          logger.debug(`Waiting ${delayTime}ms before next page...`);
          await delay(delayTime);
          await this.page!.waitForLoadState('domcontentloaded');
        }
      }
    } catch (error) {
      logger.error(`Failed to scrape ${this.siteConfig.name} - ${category.name}`, error as Error);
      await this.debugPage(`Error for ${category.name}`);
    }

    return products;
  }

  private async waitForProducts(): Promise<boolean> {
    if (!this.page) return false;

    const selectors = [
      this.siteConfig.selectors.productCard,
      'article.prd',
      '.product-card',
      '.item',
      '[data-testid="product"]',
      '.product-item',
      '.goods-item',
      'article',
      '.product'
    ];

    for (const selector of selectors) {
      try {
        await this.page.waitForSelector(selector, { 
          timeout: 5000,
          state: 'attached'
        });
        logger.debug(`Found products with selector: ${selector}`);
        return true;
      } catch (e) {
        continue;
      }
    }

    return false;
  }

  protected abstract scrapeCurrentPage(category: Category): Promise<Product[]>;

  protected async navigateToCategory(url: string): Promise<void> {
    if (!this.page) throw new Error('Page not initialized');
    
    try {
      await this.page.goto(url, {
        waitUntil: 'domcontentloaded',
        timeout: config.requestTimeout
      });
    } catch (error) {
      logger.error(`Failed to navigate to ${url}`, error as Error);
      throw error;
    }
  }

  protected async handlePopups(): Promise<void> {
    if (!this.page) return;

    try {
      // Try multiple cookie accept selectors
      const cookieSelectors = [
        this.siteConfig.selectors.cookieAccept,
        '[data-testid="cookie-accept"]',
        '.cookie-accept',
        'button:has-text("Accept")',
        'button:has-text("Accept All")',
        'button:has-text("OK")',
        '.accept-cookies',
        '#cookie-accept'
      ];

      for (const selector of cookieSelectors) {
        try {
          const cookieBtn = this.page.locator(selector);
          if (await cookieBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
            await cookieBtn.click();
            logger.debug(`Clicked cookie button with selector: ${selector}`);
            await delay(1000);
            break;
          }
        } catch (e) {
          continue;
        }
      }

      // Try multiple close popup selectors
      const closeSelectors = [
        this.siteConfig.selectors.closePopup,
        '[aria-label="Close"]',
        '.popup-close',
        '._close',
        'button:has-text("Close")',
        '.modal-close',
        '[data-testid="close"]',
        '.close-btn'
      ];

      for (const selector of closeSelectors) {
        try {
          const closeBtn = this.page.locator(selector);
          if (await closeBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
            await closeBtn.click();
            logger.debug(`Clicked close button with selector: ${selector}`);
            await delay(1000);
            break;
          }
        } catch (e) {
          continue;
        }
      }
    } catch (error) {
      logger.warn(`Error handling popups for ${this.siteConfig.name}`, { error: (error as Error).message });
    }
  }

  protected async goToNextPage(): Promise<boolean> {
    if (!this.page) return false;

    try {
      const nextSelectors = [
        this.siteConfig.selectors.nextPage,
        'a[aria-label="Next"]',
        'button:has-text("Next")',
        '.next-page',
        '.pagination-next',
        'a:has-text("Next")',
        '.next',
        '[data-testid="next-page"]'
      ];

      for (const selector of nextSelectors) {
        try {
          const nextButton = this.page.locator(selector);
          if (await nextButton.isVisible({ timeout: 2000 }).catch(() => false)) {
            await nextButton.click();
            await this.page.waitForLoadState('domcontentloaded');
            logger.debug(`Clicked next page with selector: ${selector}`);
            return true;
          }
        } catch (e) {
          continue;
        }
      }
      return false;
    } catch (error) {
      logger.debug('No next page found or error clicking next page');
      return false;
    }
  }

  protected async scrollToLoad(): Promise<void> {
    if (!this.page) return;

    const scrollCount = Math.min(config.scrollCount, 5);
    for (let i = 0; i < scrollCount; i++) {
      await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      const delayTime = 1500 + Math.random() * 1000;
      await delay(delayTime);
      
      // Scroll back up slightly to trigger lazy loading
      if (i < scrollCount - 1) {
        await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.8));
        await delay(500);
      }
    }
  }

  protected async extractProductData(
    card: any,
    category: string,
    selectors: any
  ): Promise<Product | null> {
    try {
      // Try multiple name selectors
      let name = 'N/A';
      const nameSelectors = [
        selectors.name,
        'a.name',
        '[data-testid="product-name"]',
        '.product-name',
        '.name',
        'h3 a',
        '.title',
        '.product-title'
      ];

      for (const selector of nameSelectors) {
        try {
          if (await card.locator(selector).count() > 0) {
            const text = await card.locator(selector).first().innerText();
            if (text && text.trim().length > 0) {
              name = text;
              break;
            }
          }
        } catch (e) {
          continue;
        }
      }

      if (!name || name === 'N/A' || name.trim().length === 0) return null;

      // Try multiple price selectors
      let currentPrice = 'N/A';
      const priceSelectors = [
        selectors.currentPrice,
        '.prc',
        '[data-testid="product-price"]',
        '.price',
        '.sale-price',
        '.current-price',
        '.product-price'
      ];

      for (const selector of priceSelectors) {
        try {
          if (await card.locator(selector).count() > 0) {
            const text = await card.locator(selector).first().innerText();
            if (text && text.trim().length > 0) {
              currentPrice = text;
              break;
            }
          }
        } catch (e) {
          continue;
        }
      }

      // Old price
      let oldPrice: string | undefined;
      const oldPriceSelectors = [
        selectors.oldPrice,
        '.old',
        '[data-testid="old-price"]',
        '.original-price',
        '.market-price',
        '.old-price'
      ];

      for (const selector of oldPriceSelectors) {
        try {
          if (await card.locator(selector).count() > 0) {
            const text = await card.locator(selector).first().innerText();
            if (text && text.trim().length > 0) {
              oldPrice = text;
              break;
            }
          }
        } catch (e) {
          continue;
        }
      }

      // Discount
      let discountPercentage: string | undefined;
      const discountSelectors = [
        selectors.discount,
        '.bdg._dsct',
        '[data-testid="discount"]',
        '.discount',
        '.tag-discount',
        '.sale-tag'
      ];

      for (const selector of discountSelectors) {
        try {
          if (await card.locator(selector).count() > 0) {
            const text = await card.locator(selector).first().innerText();
            if (text && text.trim().length > 0) {
              discountPercentage = text;
              break;
            }
          }
        } catch (e) {
          continue;
        }
      }

      // Rating
      let rating: string | undefined;
      const ratingSelectors = [
        selectors.rating,
        '.stars',
        'svg[data-testid="star-icon"]',
        '.rating',
        '.star-rating'
      ];

      for (const selector of ratingSelectors) {
        try {
          if (await card.locator(selector).count() > 0) {
            const text = await card.locator(selector).first().innerText();
            if (text && text.trim().length > 0) {
              rating = text;
              break;
            }
          }
        } catch (e) {
          continue;
        }
      }

      // Reviews
      let reviews: string | undefined;
      const reviewsSelectors = [
        selectors.reviews,
        '.rev',
        '[data-testid="reviews"]',
        '.review-count',
        '.reviews'
      ];

      for (const selector of reviewsSelectors) {
        try {
          if (await card.locator(selector).count() > 0) {
            const text = await card.locator(selector).first().innerText();
            if (text && text.trim().length > 0) {
              reviews = text;
              break;
            }
          }
        } catch (e) {
          continue;
        }
      }

      // Availability
      let availability: 'In Stock' | 'Out of Stock' | 'Limited Stock' | 'Unknown' = 'Unknown';
      const availabilitySelectors = [
        selectors.availability,
        '.stk',
        '.-out-of-stock',
        '.stock-status',
        '.inventory',
        '.stock'
      ];

      for (const selector of availabilitySelectors) {
        try {
          if (await card.locator(selector).count() > 0) {
            const text = await card.locator(selector).first().innerText();
            if (text) {
              const lowerText = text.toLowerCase();
              if (lowerText.includes('out of stock') || lowerText.includes('outofstock')) {
                availability = 'Out of Stock';
              } else if (lowerText.includes('limited')) {
                availability = 'Limited Stock';
              } else if (lowerText.includes('in stock') || lowerText.includes('available')) {
                availability = 'In Stock';
              } else {
                availability = 'In Stock';
              }
              break;
            }
          }
        } catch (e) {
          continue;
        }
      }

      // If no availability found, assume In Stock
      if (availability === 'Unknown') {
        availability = 'In Stock';
      }

      // Product URL
      let productUrl = '';
      const urlSelectors = ['a.name', 'a.product-link', 'a[href*="/product/"]', 'a'];
      for (const selector of urlSelectors) {
        try {
          if (await card.locator(selector).first().count() > 0) {
            const href = await card.locator(selector).first().getAttribute('href');
            if (href && href.trim().length > 0) {
              productUrl = href.startsWith('http') ? href : `${this.siteConfig.baseUrl}${href}`;
              break;
            }
          }
        } catch (e) {
          continue;
        }
      }

      // Image URL
      let imageUrl = '';
      const imgSelectors = ['img.img', 'img[data-src]', 'img[src]', 'img'];
      for (const selector of imgSelectors) {
        try {
          if (await card.locator(selector).first().count() > 0) {
            const img = card.locator(selector).first();
            imageUrl = await img.getAttribute('data-src') || 
                       await img.getAttribute('src') || 
                       '';
            if (imageUrl && imageUrl.trim().length > 0) break;
          }
        } catch (e) {
          continue;
        }
      }

      // Clean and validate data
      const product: Product = {
        id: generateId(productUrl || name),
        name: cleanText(name),
        currentPrice: cleanText(currentPrice),
        oldPrice: oldPrice ? cleanText(oldPrice) : undefined,
        discountPercentage: discountPercentage ? cleanText(discountPercentage) : undefined,
        rating: rating ? cleanText(rating) : 'No rating',
        reviews: reviews ? cleanText(reviews) : undefined,
        availability,
        category: category,
        site: this.siteConfig.name,
        productUrl: productUrl || '',
        imageUrl: imageUrl || '',
        scrapedAt: new Date().toISOString()
      };

      return product;
    } catch (error) {
      // Silently fail for individual products
      return null;
    }
  }

  protected async debugPage(message: string): Promise<void> {
    if (process.env.LOG_LEVEL === 'debug') {
      try {
        if (!this.page) return;
        
        const timestamp = Date.now();
        const title = await this.page.title().catch(() => 'Unknown');
        const url = this.page.url();
        
        logger.debug(`[DEBUG] ${message} - Title: ${title}, URL: ${url}`);
        
        // Save screenshot
        const screenshotPath = `${this.debugDir}/screenshot-${this.siteConfig.id}-${timestamp}.png`;
        await this.page.screenshot({ 
          path: screenshotPath,
          fullPage: true 
        });
        logger.debug(`Screenshot saved: ${screenshotPath}`);
        
        // Save HTML
        const htmlPath = `${this.debugDir}/page-${this.siteConfig.id}-${timestamp}.html`;
        const html = await this.page.content();
        fs.writeFileSync(htmlPath, html);
        logger.debug(`HTML saved: ${htmlPath}`);
        
        // Get visible text content
        const bodyText = await this.page.evaluate(() => document.body.innerText);
        const preview = bodyText.substring(0, 500).replace(/\s+/g, ' ');
        logger.debug(`Page text preview: ${preview}...`);
        
        // Check for specific elements
        const productCount = await this.page.locator('article.prd, .product-card, .item').count();
        logger.debug(`Product-like elements found: ${productCount}`);
        
        // Check for common Jumia elements
        if (url.includes('jumia')) {
          const hasProducts = await this.page.locator('.products, .product-list, .product-grid').count();
          logger.debug(`Product container elements: ${hasProducts}`);
        }
        
      } catch (error) {
        logger.warn(`Debug page error: ${(error as Error).message}`);
      }
    }
  }

  async close(): Promise<void> {
    if (this.browser) {
      try {
        await this.browser.close();
      } catch (error) {
        logger.warn(`Error closing browser: ${(error as Error).message}`);
      }
    }
  }
}