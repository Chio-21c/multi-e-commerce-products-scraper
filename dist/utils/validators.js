"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Validators = void 0;
class Validators {
    static validateProduct(product) {
        if (!product.name || product.name === 'N/A')
            return false;
        if (!product.currentPrice || product.currentPrice === 'N/A')
            return false;
        if (!product.category)
            return false;
        if (!product.site)
            return false;
        if (!product.productUrl)
            return false;
        return true;
    }
    static validateSiteConfig(config) {
        if (!config.id)
            return false;
        if (!config.name)
            return false;
        if (!config.baseUrl)
            return false;
        if (!config.categories || config.categories.length === 0)
            return false;
        if (!config.selectors)
            return false;
        return true;
    }
    static sanitizeProduct(product) {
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
    static isValidUrl(url) {
        try {
            new URL(url);
            return true;
        }
        catch {
            return false;
        }
    }
    static isValidPrice(price) {
        const cleaned = price.replace(/[^0-9.]/g, '');
        const num = parseFloat(cleaned);
        return !isNaN(num) && num >= 0;
    }
    static validateProducts(products) {
        return products.filter(p => this.validateProduct(p));
    }
    static validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    static validateDate(date) {
        const d = new Date(date);
        return !isNaN(d.getTime());
    }
}
exports.Validators = Validators;
//# sourceMappingURL=validators.js.map