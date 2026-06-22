"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.delay = delay;
exports.cleanText = cleanText;
exports.extractNumberFromString = extractNumberFromString;
exports.sanitizeCategory = sanitizeCategory;
exports.getTodayDate = getTodayDate;
exports.getTimestamp = getTimestamp;
exports.chunkArray = chunkArray;
exports.generateId = generateId;
exports.formatCurrency = formatCurrency;
const crypto_1 = require("crypto");
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
function cleanText(text) {
    return text.replace(/\s+/g, ' ').trim();
}
function extractNumberFromString(str) {
    const match = str.match(/\d+\.?\d*/);
    return match ? parseFloat(match[0]) : null;
}
function sanitizeCategory(category) {
    return category.replace(/\s+/g, '_').toLowerCase();
}
function getTodayDate() {
    return new Date().toISOString().split('T')[0];
}
function getTimestamp() {
    return new Date().toISOString().replace(/[:.]/g, '-');
}
function chunkArray(array, size) {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
        chunks.push(array.slice(i, i + size));
    }
    return chunks;
}
function generateId(input) {
    return (0, crypto_1.createHash)('sha256').update(input).digest('hex').substring(0, 16);
}
function formatCurrency(amount, currency = 'KES') {
    return `${currency} ${amount.toFixed(2)}`;
}
//# sourceMappingURL=helpers.js.map