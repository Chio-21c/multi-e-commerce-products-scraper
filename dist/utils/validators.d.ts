import { Product, SiteConfig } from '../types';
export declare class Validators {
    static validateProduct(product: Partial<Product>): boolean;
    static validateSiteConfig(config: SiteConfig): boolean;
    static sanitizeProduct(product: Product): Product;
    static isValidUrl(url: string): boolean;
    static isValidPrice(price: string): boolean;
    static validateProducts(products: Product[]): Product[];
    static validateEmail(email: string): boolean;
    static validateDate(date: string): boolean;
}
//# sourceMappingURL=validators.d.ts.map