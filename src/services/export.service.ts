import fs from 'fs-extra';
import path from 'path';
import { Product, DailyReport } from '../types';
import { logger } from './logger.service';
import { createObjectCsvWriter } from 'csv-writer';

export class ExportService {
  private outputDir: string;

  constructor() {
    this.outputDir = path.resolve(process.cwd(), 'output');
    this.ensureDirectories();
  }

  private ensureDirectories(): void {
    const dirs = ['json', 'csv', 'logs', 'reports'];
    for (const dir of dirs) {
      fs.ensureDirSync(path.join(this.outputDir, dir));
    }
  }

  async exportToJSON(products: Product[], site: string, category: string): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const sanitizedSite = site.replace(/\s+/g, '_').toLowerCase();
    const sanitizedCategory = category.replace(/\s+/g, '_').toLowerCase();
    const filename = `${sanitizedSite}-${sanitizedCategory}-${timestamp}.json`;
    const filePath = path.join(this.outputDir, 'json', filename);

    const data = {
      site,
      category,
      scrapedAt: new Date().toISOString(),
      totalProducts: products.length,
      products
    };

    await fs.writeJSON(filePath, data, { spaces: 2 });
    logger.info(`Exported ${products.length} products to JSON: ${filePath}`);
    return filePath;
  }

  async exportToCSV(products: Product[], site: string, category: string): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const sanitizedSite = site.replace(/\s+/g, '_').toLowerCase();
    const sanitizedCategory = category.replace(/\s+/g, '_').toLowerCase();
    const filename = `${sanitizedSite}-${sanitizedCategory}-${timestamp}.csv`;
    const filePath = path.join(this.outputDir, 'csv', filename);

    const csvWriter = createObjectCsvWriter({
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
    logger.info(`Exported ${products.length} products to CSV: ${filePath}`);
    return filePath;
  }

  async saveDailyReport(report: DailyReport): Promise<string> {
    const filename = `report-${report.date}.json`;
    const filePath = path.join(this.outputDir, 'reports', filename);
    
    await fs.writeJSON(filePath, report, { spaces: 2 });
    logger.info(`Daily report saved: ${filePath}`);
    return filePath;
  }

  async saveCombinedReport(products: Product[]): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `combined-report-${timestamp}.json`;
    const filePath = path.join(this.outputDir, 'json', filename);

    const data = {
      scrapedAt: new Date().toISOString(),
      totalProducts: products.length,
      sites: [...new Set(products.map(p => p.site))],
      categories: [...new Set(products.map(p => p.category))],
      products
    };

    await fs.writeJSON(filePath, data, { spaces: 2 });
    logger.info(`Combined report saved: ${filePath}`);
    return filePath;
  }
}