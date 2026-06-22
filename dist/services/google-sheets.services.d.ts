import { Product, DailyReport } from '../types';
export declare class GoogleSheetsService {
    private doc;
    private initialized;
    private enabled;
    constructor();
    private initialize;
    private getHeaders;
    private productToRow;
    appendProducts(products: Product[], site: string, category: string): Promise<number>;
    updateSummarySheet(report: DailyReport): Promise<void>;
    isEnabled(): boolean;
}
//# sourceMappingURL=google-sheets.services.d.ts.map