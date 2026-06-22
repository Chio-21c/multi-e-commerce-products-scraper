"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("./config");
const site_config_1 = require("./config/site.config");
const logger_service_1 = require("./services/logger.service");
const scraper_service_1 = require("./services/scraper.service");
const google_sheets_services_1 = require("./services/google-sheets.services");
const export_service_1 = require("./services/export.service");
const report_generator_1 = require("./reports/report-generator");
async function main() {
    const startTime = Date.now();
    logger_service_1.logger.info('Starting Multi-Sites Scraper');
    try {
        // Validate configuration
        (0, config_1.validateConfig)();
        logger_service_1.logger.info('Configuration validated');
        if (!config_1.config.googleSheetsEnabled) {
            logger_service_1.logger.warn('Google Sheets is not configured. Scraping will continue but data will only be saved locally.');
            logger_service_1.logger.warn('To enable Google Sheets, set GOOGLE_SHEET_ID, GOOGLE_CLIENT_EMAIL, and GOOGLE_PRIVATE_KEY in .env');
        }
        // Initialize services
        const scraperService = new scraper_service_1.ScraperService();
        const sheetsService = new google_sheets_services_1.GoogleSheetsService();
        const exportService = new export_service_1.ExportService();
        const reportGenerator = new report_generator_1.ReportGenerator();
        // Initialize scrapers
        await scraperService.initializeAll();
        logger_service_1.logger.info('Scrapers initialized');
        const allProducts = [];
        // Scrape each site
        for (const site of site_config_1.SITES) {
            try {
                logger_service_1.logger.info(`Processing site: ${site.name}`);
                const results = await scraperService.scrapeSite(site);
                for (const result of results) {
                    if (result.success && result.products.length > 0) {
                        const uniqueProducts = removeDuplicates(result.products);
                        // Export to JSON and CSV (always)
                        await exportService.exportToJSON(uniqueProducts, result.site, result.category);
                        await exportService.exportToCSV(uniqueProducts, result.site, result.category);
                        // Upload to Google Sheets (only if enabled)
                        if (sheetsService.isEnabled()) {
                            const addedCount = await sheetsService.appendProducts(uniqueProducts, result.site, result.category);
                            logger_service_1.logger.info(`Added ${addedCount} products to Google Sheets for ${result.site} - ${result.category}`);
                        }
                        else {
                            logger_service_1.logger.info(`Skipping Google Sheets upload for ${result.site} - ${result.category} (disabled)`);
                        }
                        allProducts.push(...uniqueProducts);
                    }
                    else {
                        logger_service_1.logger.warn(`No products found or scraping failed for ${site.name} - ${result.category}`);
                    }
                }
            }
            catch (error) {
                logger_service_1.logger.error(`Failed to process site ${site.name}`, error);
            }
        }
        // Close scrapers
        await scraperService.closeAll();
        // Generate reports
        if (allProducts.length > 0) {
            const report = reportGenerator.generateDailyReport(allProducts);
            // Save report
            await exportService.saveDailyReport(report);
            await exportService.saveCombinedReport(allProducts);
            // Update Google Sheets summary (only if enabled)
            if (sheetsService.isEnabled()) {
                await sheetsService.updateSummarySheet(report);
            }
            // Log summary
            logger_service_1.logger.info('Report Summary:');
            logger_service_1.logger.info(`  Total Products: ${report.totalProductsScraped}`);
            logger_service_1.logger.info(`  In Stock: ${report.totalInStock}`);
            logger_service_1.logger.info(`  Out of Stock: ${report.totalOutOfStock}`);
            logger_service_1.logger.info(`  Average Price: $${report.averagePrice.toFixed(2)}`);
            for (const [site, siteData] of Object.entries(report.sites)) {
                logger_service_1.logger.info(`  ${site}: ${siteData.totalProducts} products, Avg Price: $${siteData.averagePrice.toFixed(2)}`);
                for (const [category, categoryData] of Object.entries(siteData.categories)) {
                    logger_service_1.logger.info(`    ${category}: ${categoryData.count} products, In Stock: ${categoryData.productsInStock}`);
                }
            }
        }
        else {
            logger_service_1.logger.warn('No products scraped from any site');
        }
        const executionTime = Date.now() - startTime;
        logger_service_1.logger.info(`Scraping completed in ${(executionTime / 1000).toFixed(2)} seconds`);
    }
    catch (error) {
        logger_service_1.logger.error('Fatal error in main execution', error);
        process.exit(1);
    }
}
function removeDuplicates(products) {
    const seen = new Set();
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
    logger_service_1.logger.info('Received SIGINT. Shutting down gracefully...');
    process.exit(0);
});
process.on('SIGTERM', () => {
    logger_service_1.logger.info('Received SIGTERM. Shutting down gracefully...');
    process.exit(0);
});
// Run the application
main().catch(error => {
    logger_service_1.logger.error('Unhandled error', error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map