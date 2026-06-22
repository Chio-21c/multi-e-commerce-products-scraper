"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleSheetsService = void 0;
const google_spreadsheet_1 = require("google-spreadsheet");
const google_auth_library_1 = require("google-auth-library");
const config_1 = require("../config");
const logger_service_1 = require("./logger.service");
class GoogleSheetsService {
    constructor() {
        this.doc = null;
        this.initialized = false;
        this.enabled = config_1.config.googleSheetsEnabled;
        if (!this.enabled) {
            logger_service_1.logger.info('Google Sheets integration is disabled. Scraping will continue without it.');
            return;
        }
        try {
            const auth = new google_auth_library_1.JWT({
                email: config_1.config.googleSheets.clientEmail,
                key: config_1.config.googleSheets.privateKey,
                scopes: ['https://www.googleapis.com/auth/spreadsheets']
            });
            this.doc = new google_spreadsheet_1.GoogleSpreadsheet(config_1.config.googleSheets.spreadsheetId, auth);
        }
        catch (error) {
            logger_service_1.logger.error('Failed to initialize Google Sheets service', error);
            this.enabled = false;
            this.doc = null;
        }
    }
    async initialize() {
        if (!this.enabled || !this.doc) {
            return;
        }
        if (!this.initialized) {
            try {
                await this.doc.loadInfo();
                this.initialized = true;
                logger_service_1.logger.info('Google Sheets service initialized successfully');
            }
            catch (error) {
                logger_service_1.logger.error('Failed to load Google Sheets document', error);
                this.enabled = false;
                this.doc = null;
                throw error;
            }
        }
    }
    getHeaders() {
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
    productToRow(product) {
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
    async appendProducts(products, site, category) {
        if (!this.enabled || !this.doc) {
            logger_service_1.logger.info(`Google Sheets disabled. Skipping upload for ${site} - ${category}`);
            return 0;
        }
        try {
            await this.initialize();
            if (!this.doc) {
                logger_service_1.logger.warn('Google Sheets document not available');
                return 0;
            }
            const sheetName = `${site} - ${category}`;
            let sheet = this.doc.sheetsByTitle[sheetName];
            if (!sheet) {
                sheet = await this.doc.addSheet({
                    title: sheetName,
                    headerValues: this.getHeaders()
                });
                logger_service_1.logger.info(`Created new sheet: ${sheetName}`);
            }
            const rows = await sheet.getRows();
            const existingUrls = new Set();
            for (const row of rows) {
                const url = row.get('Product URL');
                if (url) {
                    existingUrls.add(url);
                }
            }
            const newProducts = products.filter(p => !existingUrls.has(p.productUrl));
            if (newProducts.length === 0) {
                logger_service_1.logger.info(`No new products to add to ${sheetName}`);
                return 0;
            }
            const rowsToAdd = newProducts.map(p => this.productToRow(p));
            await sheet.addRows(rowsToAdd);
            logger_service_1.logger.info(`Added ${newProducts.length} new products to ${sheetName}`);
            return newProducts.length;
        }
        catch (error) {
            logger_service_1.logger.error(`Failed to append products to Google Sheets`, error);
            // Don't throw - just log the error and continue
            return 0;
        }
    }
    async updateSummarySheet(report) {
        if (!this.enabled || !this.doc) {
            logger_service_1.logger.info('Google Sheets disabled. Skipping summary update');
            return;
        }
        try {
            await this.initialize();
            if (!this.doc) {
                return;
            }
            let summarySheet = this.doc.sheetsByTitle['Summary'];
            if (!summarySheet) {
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
            await summarySheet.setHeaderRow(rows[0]);
            await summarySheet.addRows(rows.slice(1));
            logger_service_1.logger.info('Summary sheet updated');
        }
        catch (error) {
            logger_service_1.logger.error('Failed to update summary sheet', error);
            // Don't throw - just log the error and continue
        }
    }
    isEnabled() {
        return this.enabled && this.doc !== null;
    }
}
exports.GoogleSheetsService = GoogleSheetsService;
//# sourceMappingURL=google-sheets.services.js.map