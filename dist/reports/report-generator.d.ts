import { Product, DailyReport, ScraperStats } from '../types';
export declare class ReportGenerator {
    generateDailyReport(products: Product[]): DailyReport;
    generateScraperStats(results: any[]): ScraperStats;
    private parsePrice;
    generateSummaryText(report: DailyReport): string;
}
//# sourceMappingURL=report-generator.d.ts.map