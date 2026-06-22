export interface AppConfig {
    headless: boolean;
    scrollCount: number;
    maxRetries: number;
    googleSheets: GoogleSheetsConfig;
    concurrency: number;
    requestTimeout: number;
    googleSheetsEnabled: boolean;
}
export interface GoogleSheetsConfig {
    spreadsheetId: string;
    clientEmail: string;
    privateKey: string;
}
export interface Category {
    name: string;
    url: string;
}
export interface SiteSelectors {
    productCard: string;
    name: string;
    currentPrice: string;
    oldPrice: string;
    discount: string;
    rating: string;
    reviews: string;
    availability: string;
    nextPage: string;
    cookieAccept: string;
    closePopup: string;
}
export interface SiteConfig {
    id: string;
    name: string;
    baseUrl: string;
    categories: Category[];
    selectors: SiteSelectors;
}
export interface Product {
    id: string;
    name: string;
    currentPrice: string;
    oldPrice?: string;
    discountPercentage?: string;
    rating: string;
    reviews?: string;
    availability: 'In Stock' | 'Out of Stock' | 'Limited Stock' | 'Unknown';
    category: string;
    site: string;
    productUrl: string;
    imageUrl: string;
    scrapedAt: string;
}
export interface ScrapingResult {
    site: string;
    category: string;
    products: Product[];
    pagesScraped: number;
    startTime: string;
    endTime: string;
    success: boolean;
    error?: string;
}
export interface CategoryReport {
    count: number;
    productsInStock: number;
    productsOutOfStock: number;
    averagePrice: number;
}
export interface SiteReport {
    categories: {
        [key: string]: CategoryReport;
    };
    totalProducts: number;
    averagePrice: number;
}
export interface DailyReport {
    date: string;
    totalProductsScraped: number;
    sites: {
        [key: string]: SiteReport;
    };
    totalInStock: number;
    totalOutOfStock: number;
    averagePrice: number;
}
export interface ScraperStats {
    totalProducts: number;
    totalPages: number;
    successRate: number;
    errors: string[];
    startTime: string;
    endTime: string;
}
//# sourceMappingURL=index.d.ts.map