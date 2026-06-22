"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportService = void 0;
const fs_extra_1 = __importDefault(require("fs-extra"));
const path_1 = __importDefault(require("path"));
const logger_service_1 = require("./logger.service");
const csv_writer_1 = require("csv-writer");
class ExportService {
    constructor() {
        this.outputDir = path_1.default.resolve(process.cwd(), 'output');
        this.ensureDirectories();
    }
    ensureDirectories() {
        const dirs = ['json', 'csv', 'logs', 'reports'];
        for (const dir of dirs) {
            fs_extra_1.default.ensureDirSync(path_1.default.join(this.outputDir, dir));
        }
    }
    async exportToJSON(products, site, category) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const sanitizedSite = site.replace(/\s+/g, '_').toLowerCase();
        const sanitizedCategory = category.replace(/\s+/g, '_').toLowerCase();
        const filename = `${sanitizedSite}-${sanitizedCategory}-${timestamp}.json`;
        const filePath = path_1.default.join(this.outputDir, 'json', filename);
        const data = {
            site,
            category,
            scrapedAt: new Date().toISOString(),
            totalProducts: products.length,
            products
        };
        await fs_extra_1.default.writeJSON(filePath, data, { spaces: 2 });
        logger_service_1.logger.info(`Exported ${products.length} products to JSON: ${filePath}`);
        return filePath;
    }
    async exportToCSV(products, site, category) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const sanitizedSite = site.replace(/\s+/g, '_').toLowerCase();
        const sanitizedCategory = category.replace(/\s+/g, '_').toLowerCase();
        const filename = `${sanitizedSite}-${sanitizedCategory}-${timestamp}.csv`;
        const filePath = path_1.default.join(this.outputDir, 'csv', filename);
        const csvWriter = (0, csv_writer_1.createObjectCsvWriter)({
            path: filePath,
            header: [
                { id: 'name', title: 'Product Name' },
                { id: 'currentPrice', title: 'Current Price' },
                { id: 'oldPrice', title: 'Old Price' },
                { id: 'discountPercentage', title: 'Discount' },
                { id: 'rating', title: 'Rating' },
                { id: 'reviews', title: 'Reviews' },
                { id: 'availability', title: 'Availability' },
                { id: 'category', title: 'Category' },
                { id: 'site', title: 'Site' },
                { id: 'productUrl', title: 'Product URL' },
                { id: 'imageUrl', title: 'Image URL' },
                { id: 'scrapedAt', title: 'Scraped At' }
            ]
        });
        await csvWriter.writeRecords(products);
        logger_service_1.logger.info(`Exported ${products.length} products to CSV: ${filePath}`);
        return filePath;
    }
    async saveDailyReport(report) {
        const filename = `report-${report.date}.json`;
        const filePath = path_1.default.join(this.outputDir, 'reports', filename);
        await fs_extra_1.default.writeJSON(filePath, report, { spaces: 2 });
        logger_service_1.logger.info(`Daily report saved: ${filePath}`);
        return filePath;
    }
    async saveCombinedReport(products) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `combined-report-${timestamp}.json`;
        const filePath = path_1.default.join(this.outputDir, 'json', filename);
        const data = {
            scrapedAt: new Date().toISOString(),
            totalProducts: products.length,
            sites: [...new Set(products.map(p => p.site))],
            categories: [...new Set(products.map(p => p.category))],
            products
        };
        await fs_extra_1.default.writeJSON(filePath, data, { spaces: 2 });
        logger_service_1.logger.info(`Combined report saved: ${filePath}`);
        return filePath;
    }
}
exports.ExportService = ExportService;
//# sourceMappingURL=export.service.js.map