"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportGenerator = void 0;
class ReportGenerator {
    generateDailyReport(products) {
        const date = new Date().toISOString().split('T')[0];
        const sites = {};
        let totalInStock = 0;
        let totalOutOfStock = 0;
        let totalPriceSum = 0;
        let totalPriceCount = 0;
        const siteMap = new Map();
        for (const product of products) {
            if (!siteMap.has(product.site)) {
                siteMap.set(product.site, new Map());
            }
            const categoryMap = siteMap.get(product.site);
            if (!categoryMap.has(product.category)) {
                categoryMap.set(product.category, []);
            }
            categoryMap.get(product.category).push(product);
        }
        for (const [site, categoryMap] of siteMap) {
            sites[site] = {
                categories: {},
                totalProducts: 0,
                averagePrice: 0
            };
            let siteTotal = 0;
            let sitePriceSum = 0;
            let sitePriceCount = 0;
            for (const [category, categoryProducts] of categoryMap) {
                const count = categoryProducts.length;
                const productsInStock = categoryProducts.filter(p => p.availability === 'In Stock').length;
                const productsOutOfStock = categoryProducts.filter(p => p.availability === 'Out of Stock').length;
                totalInStock += productsInStock;
                totalOutOfStock += productsOutOfStock;
                const prices = categoryProducts
                    .map(p => this.parsePrice(p.currentPrice))
                    .filter(p => p !== null);
                const avgPrice = prices.length > 0
                    ? prices.reduce((a, b) => a + b, 0) / prices.length
                    : 0;
                sites[site].categories[category] = {
                    count,
                    productsInStock,
                    productsOutOfStock,
                    averagePrice: avgPrice
                };
                siteTotal += count;
                sitePriceSum += prices.reduce((a, b) => a + b, 0);
                sitePriceCount += prices.length;
                totalPriceSum += prices.reduce((a, b) => a + b, 0);
                totalPriceCount += prices.length;
            }
            sites[site].totalProducts = siteTotal;
            sites[site].averagePrice = sitePriceCount > 0 ? sitePriceSum / sitePriceCount : 0;
        }
        const averagePrice = totalPriceCount > 0 ? totalPriceSum / totalPriceCount : 0;
        return {
            date,
            totalProductsScraped: products.length,
            sites,
            totalInStock,
            totalOutOfStock,
            averagePrice
        };
    }
    generateScraperStats(results) {
        const totalProducts = results.reduce((sum, r) => sum + r.products.length, 0);
        const totalPages = results.reduce((sum, r) => sum + r.pagesScraped, 0);
        const successCount = results.filter(r => r.success).length;
        const successRate = results.length > 0 ? (successCount / results.length) * 100 : 0;
        const errors = results.filter(r => !r.success).map(r => r.error || 'Unknown error');
        return {
            totalProducts,
            totalPages,
            successRate,
            errors,
            startTime: results[0]?.startTime || new Date().toISOString(),
            endTime: results[results.length - 1]?.endTime || new Date().toISOString()
        };
    }
    parsePrice(priceStr) {
        if (!priceStr || priceStr === 'N/A')
            return null;
        const cleaned = priceStr.replace(/[^0-9.]/g, '');
        const price = parseFloat(cleaned);
        return isNaN(price) ? null : price;
    }
    generateSummaryText(report) {
        let text = 'Scraping Report Summary\n';
        text += '='.repeat(30) + '\n\n';
        text += `Date: ${report.date}\n`;
        text += `Total Products: ${report.totalProductsScraped}\n`;
        text += `In Stock: ${report.totalInStock}\n`;
        text += `Out of Stock: ${report.totalOutOfStock}\n`;
        text += `Average Price: $${report.averagePrice.toFixed(2)}\n\n`;
        text += 'Per Site Summary:\n';
        text += '-'.repeat(20) + '\n';
        for (const [site, siteData] of Object.entries(report.sites)) {
            text += `\n${site}:\n`;
            text += `  Total Products: ${siteData.totalProducts}\n`;
            text += `  Average Price: $${siteData.averagePrice.toFixed(2)}\n`;
            text += '  Categories:\n';
            for (const [category, categoryData] of Object.entries(siteData.categories)) {
                text += `    - ${category}: ${categoryData.count} products, `;
                text += `${categoryData.productsInStock} in stock, `;
                text += `Avg Price: $${categoryData.averagePrice.toFixed(2)}\n`;
            }
        }
        return text;
    }
}
exports.ReportGenerator = ReportGenerator;
//# sourceMappingURL=report-generator.js.map