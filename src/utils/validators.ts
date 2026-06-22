import { Product, SiteConfig } from '../types';

export class Validators {
  static validateProduct(product: Partial<Product>): boolean {
    if (!product.name || product.name === 'N/A') return false;
    if (!product.currentPrice || product.currentPrice === 'N/A') return false;
    if (!product.category) return false;
    if (!product.site) return false;
    if (!product.productUrl) return false;
    
    return true;
  }

  static validateSiteConfig(config: SiteConfig): boolean {
    if (!config.id) return false;
    if (!config.name) return false;
    if (!config.baseUrl) return false;
    if (!config.categories || config.categories.length === 0) return false;
    if (!config.selectors) return false;
    
    return true;
  }

  static sanitizeProduct(product: Product): Product {
    return {
      ...product,
      name: product.name.trim(),
      currentPrice: product.currentPrice.trim(),
      oldPrice: product.oldPrice?.trim(),
      discountPercentage: product.discountPercentage?.trim(),
      rating: product.rating?.trim(),
      reviews: product.reviews?.trim(),
      category: product.category.trim(),
      site: product.site.trim(),
      productUrl: product.productUrl.trim(),
      imageUrl: product.imageUrl.trim()
    };
  }

  static isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  static isValidPrice(price: string): boolean {
    const cleaned = price.replace(/[^0-9.]/g, '');
    const num = parseFloat(cleaned);
    return !isNaN(num) && num >= 0;
  }

  static validateProducts(products: Product[]): Product[] {
    return products.filter(p => this.validateProduct(p));
  }

  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static validateDate(date: string): boolean {
    const d = new Date(date);
    return !isNaN(d.getTime());
  }
}