import dotenv from 'dotenv';
import { AppConfig } from '../types';
import * as path from 'path';
import * as fs from 'fs';

// Debug: Check if .env exists
const envPath = path.resolve(process.cwd(), '.env');
console.log('[Config] Looking for .env at:', envPath);
console.log('[Config] .env exists:', fs.existsSync(envPath));

// Load .env
const result = dotenv.config();
console.log('[Config] dotenv.config() result:', result.error ? 'ERROR: ' + result.error.message : 'SUCCESS');

// Debug: Check loaded values
console.log('[Config] After loading - GOOGLE_SHEET_ID:', process.env.GOOGLE_SHEET_ID ? 'SET' : 'NOT SET');
console.log('[Config] After loading - GOOGLE_CLIENT_EMAIL:', process.env.GOOGLE_CLIENT_EMAIL ? 'SET' : 'NOT SET');
console.log('[Config] After loading - GOOGLE_PRIVATE_KEY:', process.env.GOOGLE_PRIVATE_KEY ? 'SET' : 'NOT SET');

// Make Google Sheets config optional
const requiredEnvVars = [
  // Remove Google Sheets from required vars
];

// ============================================
// HARDCODED GOOGLE SHEETS CREDENTIALS
// ============================================
// Replace these with your actual values
const HARDCODED_GOOGLE_SHEET_ID = '1zuzHqlAn7RNKnCleOJxYZjXwALpFhfPTkpkPZUsyJdU';
const HARDCODED_GOOGLE_CLIENT_EMAIL = 'heets-api-service@scraper-sheet-499821.iam.gserviceaccount.com';
const HARDCODED_GOOGLE_PRIVATE_KEY = `-----BEGIN PRIVATE KEY-----
MIIEugIBADANBgkqhkiG9w0BAQEFAASCBKQwggSgAgEAAoIBAQC3j4dSP8ylrpwB
j4AaXGlY+huZ6OYX9Z0JipEMCsGhG61yKfX6reARR9KZE9Gzz5nt19cTvBQki9pN
xtgHGWqgOxYtBz6YAYa+zo+dbXeKQ8Ce/QtcrG/Vx8arleo42TM24uyNbh3zK15A
26E5pbJ3v///dBFkKks7GjT5X0IbmlhdulFEeFuIw7hI60x9HWc+KjANCHdDxlug
Bot2+6TOkaNFRPeMKJLitI24KJ0V2atp5rnMtgEZvH3q8efKJy/SQVea5Y+813fi
qo26ZQ+DKQQWM/58MGogHYVmnwCk5HiO4sNgipuwb8/pKTrlj/6EyrBfWRjbdPzZ
dlsnbJorAgMBAAECggEABNXSDGJD2MVttJjRbgsAd2iMhj8H+JpEBbanCs3UZehd
vEPLXUwWj+iiwoeEHvFurkDg7dMm0K5NFNQSaArNBTrT4wxteKw+9BMViLcTzrTp
g7FKCv871EIhQ0R9WVFXXlsXPMPUJCNV+0K4eiqZizqn2qnLCibBuTp/1Lsj+age
vyCzaFM3O92uaEuWtTOdYszIz9kU1PkMsvtk7PLzI9/xMjR6IqkiBo4XavLkjbNo
7brARMc2QfoTcxDz4UIExKQ+oeUuYItgViXc+52H+luB0o0p0vWIdpy44sHI/hjb
owbgxXZ0/qdo4k3jt3V8yqBO/zjvKhLc6oMv1Ca9mQKBgQDcGE0S1wDGeYx0jNmS
3djyfWV/qc+tVKR5B6RUAT36UEKla/Goks6GBNpH9PjVa+0V7oMiW13KWTKoh9Mn
niOsoVkARgxA8WFCwPkYkBZSjGAs9vfSajtp48Thd6WBHKQd/ZmVyNeYkx4ZnW+xq
YlkRtkjWxNPM5m+bpWpZnZF9vwKBgQDVgXe+GjuW+aCcEfrWnpO0aEM9K6DjIrSx
Tvc2quWkVzJpCqfuqcdJ3E2MV9PD0avvOhbs4Pxqk5sreU3du8mYEbpM8XQa7zcd
n2tpoqV6uGcm+PKrCg0eMVbR2qr2/iJpta9mxDz8/32rUz1nkdDQarFCnSaUhQ6f
7JrPKxAWlQKBgHgdMwLTH3Mxpnt82siSFfHQiXHwhIw9oz0B9KZ7vw06fAS3Mj0j
UV5Gi7G1eY9PxSWw8xPu9PKXV1QuPAhZaqyq1XA5LMUiFXb5pWHHQeT4HDpnznQC
/iv+yRpHYOm09IiMo1R/Ich0s175Bb7RSXanGn1LEaPDJqm0zqN1oI8VAn8LrQjf
XI/lscEWx+Tv17w8IXeL4NbrlPpMuATM+IuWcS5QkESeyKodX+7dve/WxaChdIvM
aIFlUq0ps3iOp7ZempmVm5692clRcpR46YOEzUaUE64GJk+Ce/fvNAhrTSzRMUtNri
w9iR/Wbh96tj/pVs0GjhO7bgaGZkWIweyDwZAoGAdkswT7dMsqUtUaQIO2O7LA3v
oWA3i+tlDVwsSe1n1YuYKs0UWglLgLRSBmyDMbso4oWFT4Z13BLFSnWY42xBo3tW
wHl4qsv3lJYwYBU8cSi8ssgaCQlBUh/u4zpiwL9adcAyPfg2fnRoAUXIz/UclNYC
49Lrhs3U2vVsxSPQRHw=
-----END PRIVATE KEY-----`;

export function validateConfig(): void {
  // Log loading status for debugging
  console.log('[Config] Loading environment variables...');
  console.log('[Config] GOOGLE_SHEET_ID:', process.env.GOOGLE_SHEET_ID ? 'Set' : 'Not set');
  console.log('[Config] GOOGLE_CLIENT_EMAIL:', process.env.GOOGLE_CLIENT_EMAIL ? 'Set' : 'Not set');
  console.log('[Config] GOOGLE_PRIVATE_KEY:', process.env.GOOGLE_PRIVATE_KEY ? 'Set' : 'Not set');

  console.log('[Config] Using hardcoded Google Sheets credentials');

  // Only validate Google Sheets if they're provided
  const hasGoogleSheets = process.env.GOOGLE_SHEET_ID && 
                          process.env.GOOGLE_CLIENT_EMAIL && 
                          process.env.GOOGLE_PRIVATE_KEY;
  
  if (hasGoogleSheets) {
    // Validate the values if they exist
    const missing = [];
    if (!process.env.GOOGLE_SHEET_ID) missing.push('GOOGLE_SHEET_ID');
    if (!process.env.GOOGLE_CLIENT_EMAIL) missing.push('GOOGLE_CLIENT_EMAIL');
    if (!process.env.GOOGLE_PRIVATE_KEY) missing.push('GOOGLE_PRIVATE_KEY');
    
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

export const config: AppConfig = {
  headless: process.env.HEADLESS !== 'false',
  scrollCount: parseInt(process.env.SCROLL_COUNT || '5', 10),
  maxRetries: parseInt(process.env.MAX_RETRIES || '3', 10),
  concurrency: parseInt(process.env.CONCURRENCY || '2', 10),
  requestTimeout: parseInt(process.env.REQUEST_TIMEOUT || '30000', 10),
  googleSheets: {
    // Use hardcoded values - these will override .env
    spreadsheetId: HARDCODED_GOOGLE_SHEET_ID,
    clientEmail: HARDCODED_GOOGLE_CLIENT_EMAIL,
    privateKey: HARDCODED_GOOGLE_PRIVATE_KEY
  },
  // Always enabled when using hardcoded values
  googleSheetsEnabled: true
};