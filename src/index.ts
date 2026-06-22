import { config, validateConfig } from './config';
import { SITES } from './config/site.config';
import { logger } from './services/logger.service';
import { ScraperService } from './services/scraper.service';
import { GoogleSheetsService } from './services/google-sheets.service';
import { ExportService } from './services/export.service';
import { ReportGenerator } from './reports/report-generator';
import { Product } from './types';

async function main() {
  const startTime = Date.now();
  logger.info('Starting Multi-Sites Scraper');

  try {
    // Validate configuration
    validateConfig();
    logger.info('Configuration validated');

    // Log Google Sheets configuration status
    logger.info(`Google Sheets Enabled: ${config.googleSheetsEnabled}`);
    if (config.googleSheetsEnabled) {
      logger.info(`Google Sheets ID: ${config.googleSheets.spreadsheetId}`);
      logger.info(`Google Sheets Client Email: ${config.googleSheets.clientEmail}`);
      logger.info(`Google Sheets Private Key present: ${!!config.googleSheets.privateKey}`);
    } else {
      logger.warn('Google Sheets is not configured. Scraping will continue but data will only be saved locally.');
      logger.warn('To enable Google Sheets, set GOOGLE_SHEET_ID, GOOGLE_CLIENT_EMAIL, and GOOGLE_PRIVATE_KEY in .env');
    }

    // Initialize services
    const scraperService = new ScraperService();
    const sheetsService = new GoogleSheetsService();
    const exportService = new ExportService();
    const reportGenerator = new ReportGenerator();

    // Test Google Sheets connection
    if (sheetsService.isEnabled()) {
      logger.info('Testing Google Sheets connection...');
      const testResult = await sheetsService.testConnection();
      if (testResult.success) {
        logger.info(`Google Sheets connection successful: ${testResult.message}`);
      } else {
        logger.error(`Google Sheets connection failed: ${testResult.message}`);
        logger.warn('Continuing with local exports only...');
      }
    }

    // Initialize scrapers
    await scraperService.initializeAll();
    logger.info('Scrapers initialized');

    const allProducts: Product[] = [];

    // Scrape each site
    for (const site of SITES) {
      try {
        logger.info(`Processing site: ${site.name}`);
        const results = await scraperService.scrapeSite(site);
        
        for (const result of results) {
          if (result.success && result.products.length > 0) {
            const uniqueProducts = removeDuplicates(result.products);
            
            logger.info(`[${result.site} - ${result.category}] Found ${uniqueProducts.length} unique products`);
            
            // Export to JSON and CSV (always)
            await exportService.exportToJSON(uniqueProducts, result.site, result.category);
            await exportService.exportToCSV(uniqueProducts, result.site, result.category);
            
            // Upload to Google Sheets (only if enabled)
            if (sheetsService.isEnabled()) {
              logger.info(`[${result.site} - ${result.category}] Attempting Google Sheets upload...`);
              try {
                const addedCount = await sheetsService.appendProducts(uniqueProducts, result.site, result.category);
                if (addedCount > 0) {
                  logger.info(`[${result.site} - ${result.category}] Added ${addedCount} products to Google Sheets`);
                } else {
                  logger.info(`[${result.site} - ${result.category}] No new products to add to Google Sheets (duplicates or upload skipped)`);
                }
              } catch (error) {
                logger.error(`[${result.site} - ${result.category}] Google Sheets upload failed:`, error as Error);
              }
            } else {
              logger.info(`Skipping Google Sheets upload for ${result.site} - ${result.category} (disabled)`);
            }
            
            allProducts.push(...uniqueProducts);
          } else {
            logger.warn(`No products found or scraping failed for ${site.name} - ${result.category}`);
          }
        }
      } catch (error) {
        logger.error(`Failed to process site ${site.name}`, error as Error);
      }
    }

    // Close scrapers
    await scraperService.closeAll();

    // Generate reports
    if (allProducts.length > 0) {
      logger.info(`Generating reports for ${allProducts.length} products...`);
      const report = reportGenerator.generateDailyReport(allProducts);
      
      // Save report
      await exportService.saveDailyReport(report);
      await exportService.saveCombinedReport(allProducts);
      
      // Update Google Sheets summary (only if enabled)
      if (sheetsService.isEnabled()) {
        logger.info('Updating Google Sheets summary...');
        try {
          await sheetsService.updateSummarySheet(report);
          logger.info('Summary sheet updated successfully');
        } catch (error) {
          logger.error('Failed to update summary sheet:', error as Error);
        }
      }

      // Log summary
      logger.info('Report Summary:');
      logger.info(`  Total Products: ${report.totalProductsScraped}`);
      logger.info(`  In Stock: ${report.totalInStock}`);
      logger.info(`  Out of Stock: ${report.totalOutOfStock}`);
      logger.info(`  Average Price: $${report.averagePrice.toFixed(2)}`);
      
      for (const [site, siteData] of Object.entries(report.sites)) {
        logger.info(`  ${site}: ${siteData.totalProducts} products, Avg Price: $${siteData.averagePrice.toFixed(2)}`);
        for (const [category, categoryData] of Object.entries(siteData.categories)) {
          logger.info(`    ${category}: ${categoryData.count} products, In Stock: ${categoryData.productsInStock}`);
        }
      }
    } else {
      logger.warn('No products scraped from any site');
    }

    const executionTime = Date.now() - startTime;
    logger.info(`Scraping completed in ${(executionTime / 1000).toFixed(2)} seconds`);

  } catch (error) {
    logger.error('Fatal error in main execution', error as Error);
    process.exit(1);
  }
}

function removeDuplicates(products: Product[]): Product[] {
  const seen = new Set<string>();
  return products.filter(product => {
    const key = product.productUrl;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  logger.info('Received SIGINT. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  logger.info('Received SIGTERM. Shutting down gracefully...');
  process.exit(0);
});

// Run the application
main().catch(error => {
  logger.error('Unhandled error', error);
  process.exit(1);
});