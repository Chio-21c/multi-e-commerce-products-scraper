import { Product, DailyReport } from '../types';
export declare class ExportService {
    private outputDir;
    constructor();
    private ensureDirectories;
    exportToJSON(products: Product[], site: string, category: string): Promise<string>;
    exportToCSV(products: Product[], site: string, category: string): Promise<string>;
    saveDailyReport(report: DailyReport): Promise<string>;
    saveCombinedReport(products: Product[]): Promise<string>;
}
//# sourceMappingURL=export.service.d.ts.map