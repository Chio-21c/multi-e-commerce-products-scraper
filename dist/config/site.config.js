"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SITES = void 0;
exports.SITES = [
    {
        id: 'jumia',
        name: 'Jumia Kenya',
        baseUrl: 'https://www.jumia.co.ke',
        categories: [
            { name: 'Electronics', url: 'https://www.jumia.co.ke/electronics/' },
            { name: 'Fashion', url: 'https://www.jumia.co.ke/category-fashion-by-jumia/' },
            { name: 'Home Appliances', url: 'https://www.jumia.co.ke/home-office-appliances/' }
        ],
        selectors: {
            productCard: 'article.prd, .product-card',
            name: 'a.name, [data-testid="product-name"]',
            currentPrice: '.prc, [data-testid="product-price"]',
            oldPrice: '.old, [data-testid="old-price"]',
            discount: '.bdg._dsct, [data-testid="discount"]',
            rating: '.stars, svg[data-testid="star-icon"]',
            reviews: '.rev, [data-testid="reviews"]',
            availability: '.stk, .-out-of-stock',
            nextPage: 'a.pg[aria-label="Next"], button:has-text("Next")',
            cookieAccept: '[data-testid="cookie-accept"]',
            closePopup: '[aria-label="Close"], .popup-close, ._close'
        }
    },
    {
        id: 'kilimall',
        name: 'Kilimall Kenya',
        baseUrl: 'https://www.kilimall.co.ke',
        categories: [
            { name: 'Phones', url: 'https://www.kilimall.co.ke/category/phones' },
            { name: 'Computers', url: 'https://www.kilimall.co.ke/category/computers' }
        ],
        selectors: {
            productCard: '.product-item, .goods-item',
            name: '.product-name, .goods-name',
            currentPrice: '.price, .sale-price',
            oldPrice: '.original-price, .market-price',
            discount: '.discount, .tag-discount',
            rating: '.rating, .star-rating',
            reviews: '.review-count',
            availability: '.stock-status, .inventory',
            nextPage: '.pagination-next, .next-page',
            cookieAccept: '.cookie-accept',
            closePopup: '.modal-close, .popup-close'
        }
    }
];
//# sourceMappingURL=site.config.js.map