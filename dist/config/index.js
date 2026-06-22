"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
exports.validateConfig = validateConfig;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// Make Google Sheets config optional
const requiredEnvVars = [
// Remove Google Sheets from required vars
];
function validateConfig() {
    // Only validate Google Sheets if they're provided
    const hasGoogleSheets = process.env.GOOGLE_SHEET_ID &&
        process.env.GOOGLE_CLIENT_EMAIL &&
        process.env.GOOGLE_PRIVATE_KEY;
    if (hasGoogleSheets) {
        // Validate the values if they exist
        const missing = [];
        if (!process.env.GOOGLE_SHEET_ID)
            missing.push('GOOGLE_SHEET_ID');
        if (!process.env.GOOGLE_CLIENT_EMAIL)
            missing.push('GOOGLE_CLIENT_EMAIL');
        if (!process.env.GOOGLE_PRIVATE_KEY)
            missing.push('GOOGLE_PRIVATE_KEY');
        if (missing.length > 0) {
            throw new Error(`Missing Google Sheets environment variables: ${missing.join(', ')}`);
        }
    }
    // Validate numeric values
    const scrollCount = parseInt(process.env.SCROLL_COUNT || '5', 10);
    if (isNaN(scrollCount) || scrollCount < 1) {
        throw new Error('SCROLL_COUNT must be a positive number');
    }
    const maxRetries = parseInt(process.env.MAX_RETRIES || '3', 10);
    if (isNaN(maxRetries) || maxRetries < 1) {
        throw new Error('MAX_RETRIES must be a positive number');
    }
    const concurrency = parseInt(process.env.CONCURRENCY || '2', 10);
    if (isNaN(concurrency) || concurrency < 1) {
        throw new Error('CONCURRENCY must be a positive number');
    }
    const requestTimeout = parseInt(process.env.REQUEST_TIMEOUT || '30000', 10);
    if (isNaN(requestTimeout) || requestTimeout < 1000) {
        throw new Error('REQUEST_TIMEOUT must be at least 1000ms');
    }
}
exports.config = {
    headless: process.env.HEADLESS !== 'false',
    scrollCount: parseInt(process.env.SCROLL_COUNT || '5', 10),
    maxRetries: parseInt(process.env.MAX_RETRIES || '3', 10),
    concurrency: parseInt(process.env.CONCURRENCY || '2', 10),
    requestTimeout: parseInt(process.env.REQUEST_TIMEOUT || '30000', 10),
    googleSheets: {
        spreadsheetId: process.env.GOOGLE_SHEET_ID || '',
        clientEmail: process.env.GOOGLE_CLIENT_EMAIL || '',
        privateKey: process.env.GOOGLE_PRIVATE_KEY ? process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n') : ''
    },
    // Add flag to check if Google Sheets is configured
    googleSheetsEnabled: !!(process.env.GOOGLE_SHEET_ID &&
        process.env.GOOGLE_CLIENT_EMAIL &&
        process.env.GOOGLE_PRIVATE_KEY)
};
//# sourceMappingURL=index.js.map