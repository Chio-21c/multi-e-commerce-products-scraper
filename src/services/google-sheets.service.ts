import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import { config } from '../config';
import { logger } from './logger.service';
import { Product, DailyReport } from '../types';
import * as path from 'path';
import * as fs from 'fs';

export class GoogleSheetsService {
  private doc: GoogleSpreadsheet | null = null;
  private initialized: boolean = false;
  private enabled: boolean;

  constructor() {
    this.enabled = config.googleSheetsEnabled;
    
    logger.info(`[Google Sheets] Service created. Enabled: ${this.enabled}`);
    
    if (!this.enabled) {
      logger.info('Google Sheets integration is disabled. Scraping will continue without it.');
      return;
    }

    try {
      // Try loading from service account JSON file first
      let auth: JWT;
      const jsonPath = path.resolve(process.cwd(), 'service-account.json');
      
      if (fs.existsSync(jsonPath)) {
        logger.info(`[Google Sheets] Loading credentials from: ${jsonPath}`);
        const jsonContent = fs.readFileSync(jsonPath, 'utf8');
        const credentials = JSON.parse(jsonContent);
        
        auth = new JWT({
          email: credentials.client_email,
          key: credentials.private_key,
          scopes: ['https://www.googleapis.com/auth/spreadsheets']
        });
        logger.info('[Google Sheets] Successfully loaded credentials from service-account.json');
      } else {
        // Fallback to config (from .env or hardcoded)
        logger.info('[Google Sheets] Using credentials from config');
        auth = new JWT({
          email: config.googleSheets.clientEmail,
          key: config.googleSheets.privateKey,
          scopes: ['https://www.googleapis.com/auth/spreadsheets']
        });
      }

      this.doc = new GoogleSpreadsheet(config.googleSheets.spreadsheetId, auth);
      logger.info('[Google Sheets] Service instance created successfully');
    } catch (error) {
      logger.error('[Google Sheets] Failed to initialize service', error as Error);
      this.enabled = false;
      this.doc = null;
    }
  }

  private async initialize(): Promise<boolean> {
    if (!this.enabled || !this.doc) {
      logger.warn('[Google Sheets] Cannot initialize - service disabled or doc not available');
      return false;
    }

    if (this.initialized) {
      logger.debug('[Google Sheets] Already initialized');
      return true;
    }

    try {
      logger.info('[Google Sheets] Loading document info...');
      await this.doc.loadInfo();
      this.initialized = true;
      logger.info(`[Google Sheets] Successfully connected to spreadsheet: "${this.doc.title}"`);
      logger.info(`[Google Sheets] Found ${this.doc.sheetsByIndex.length} sheets in document`);
      
      const sheetNames = this.doc.sheetsByIndex.map(s => `"${s.title}"`).join(', ');
      logger.debug(`[Google Sheets] Existing sheets: ${sheetNames || 'none'}`);
      
      return true;
    } catch (error) {
      logger.error('[Google Sheets] Failed to load document', error as Error);
      if (error instanceof Error) {
        logger.error(`[Google Sheets] Error details: ${error.message}`);
        if (error.stack) {
          logger.error(`[Google Sheets] Stack trace: ${error.stack}`);
        }
      }
      this.enabled = false;
      this.doc = null;
      return false;
    }
  }

  private getHeaders(): string[] {
    return [
      'Product Name',
      'Current Price',
      'Old Price',
      'Discount',
      'Rating',
      'Reviews',
      'Availability',
      'Category',
      'Site',
      'Product URL',
      'Image URL',
      'Scraped At'
    ];
  }

  private productToRow(product: Product): string[] {
    return [
      product.name,
      product.currentPrice,
      product.oldPrice || '',
      product.discountPercentage || '',
      product.rating || '',
      product.reviews || '',
      product.availability,
      product.category,
      product.site,
      product.productUrl,
      product.imageUrl,
      product.scrapedAt
    ];
  }

  async appendProducts(products: Product[], site: string, category: string): Promise<number> {
    const logPrefix = `[Google Sheets] ${site} - ${category}`;
    
    logger.info(`${logPrefix} - Attempting to append ${products.length} products`);
    
    if (!this.enabled || !this.doc) {
      logger.warn(`${logPrefix} - Google Sheets disabled. Skipping upload.`);
      return 0;
    }

    if (products.length === 0) {
      logger.info(`${logPrefix} - No products to upload`);
      return 0;
    }

    try {
      const initialized = await this.initialize();
      if (!initialized || !this.doc) {
        logger.error(`${logPrefix} - Failed to initialize Google Sheets connection`);
        return 0;
      }

      const sheetName = `${site} - ${category}`;
      logger.debug(`${logPrefix} - Looking for sheet: "${sheetName}"`);
      
      let sheet = this.doc.sheetsByTitle[sheetName];
      
      if (!sheet) {
        logger.info(`${logPrefix} - Creating new sheet: "${sheetName}"`);
        sheet = await this.doc.addSheet({
          title: sheetName,
          headerValues: this.getHeaders()
        });
        logger.info(`${logPrefix} - Created new sheet successfully`);
      } else {
        logger.debug(`${logPrefix} - Found existing sheet: "${sheetName}"`);
      }

      // Get existing rows
      const rows = await sheet.getRows();
      const existingUrls = new Set<string>();
      
      for (const row of rows) {
        const url = row.get('Product URL');
        if (url) {
          existingUrls.add(url);
        }
      }
      
      const newProducts = products.filter(p => !existingUrls.has(p.productUrl));
      logger.info(`${logPrefix} - ${products.length} total, ${newProducts.length} new products to add`);

      if (newProducts.length === 0) {
        logger.info(`${logPrefix} - No new products to add (all duplicates)`);
        return 0;
      }

      const rowsToAdd = newProducts.map(p => this.productToRow(p));
      await sheet.addRows(rowsToAdd);
      
      logger.info(`${logPrefix} - Successfully added ${newProducts.length} new products to Google Sheets`);
      return newProducts.length;
      
    } catch (error) {
      logger.error(`${logPrefix} - Failed to append products`, error as Error);
      if (error instanceof Error) {
        logger.error(`${logPrefix} - Error details: ${error.message}`);
      }
      return 0;
    }
  }

  async updateSummarySheet(report: DailyReport): Promise<void> {
    logger.info('[Google Sheets] Updating summary sheet');
    
    if (!this.enabled || !this.doc) {
      logger.warn('[Google Sheets] Disabled. Skipping summary update');
      return;
    }

    try {
      const initialized = await this.initialize();
      if (!initialized || !this.doc) {
        logger.error('[Google Sheets] Failed to initialize for summary update');
        return;
      }

      let summarySheet = this.doc.sheetsByTitle['Summary'];
      if (!summarySheet) {
        logger.info('[Google Sheets] Creating new Summary sheet');
        summarySheet = await this.doc.addSheet({
          title: 'Summary',
          headerValues: ['Metric', 'Value']
        });
      }

      await summarySheet.clear();

      const rows = [
        ['Metric', 'Value'],
        ['Total Products Scraped', report.totalProductsScraped],
        ['Total In Stock', report.totalInStock],
        ['Total Out of Stock', report.totalOutOfStock],
        ['Average Price', report.averagePrice.toFixed(2)],
        ['Scrape Date', report.date],
        ['', ''],
        ['Site', 'Category', 'Products', 'In Stock', 'Out of Stock', 'Average Price']
      ];

      for (const [site, siteData] of Object.entries(report.sites)) {
        for (const [category, categoryData] of Object.entries(siteData.categories)) {
          rows.push([
            site,
            category,
            categoryData.count,
            categoryData.productsInStock,
            categoryData.productsOutOfStock,
            categoryData.averagePrice.toFixed(2)
          ]);
        }
      }

      await summarySheet.setHeaderRow(rows[0] as string[]);
      await summarySheet.addRows(rows.slice(1));

      logger.info('[Google Sheets] Summary sheet updated successfully');
      
    } catch (error) {
      logger.error('[Google Sheets] Failed to update summary sheet', error as Error);
    }
  }

  isEnabled(): boolean {
    return this.enabled && this.doc !== null;
  }

  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      logger.info('[Google Sheets] Running connection test...');
      const initialized = await this.initialize();
      if (initialized && this.doc) {
        return {
          success: true,
          message: `Connected to "${this.doc.title}" with ${this.doc.sheetsByIndex.length} sheets`
        };
      } else {
        return {
          success: false,
          message: 'Failed to initialize connection'
        };
      }
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
}