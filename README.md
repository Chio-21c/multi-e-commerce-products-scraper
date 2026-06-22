# Multi-Sites Scraper

A production-grade multi-site e-commerce scraper built with TypeScript and Playwright. Scrapes product data from **Jumia Kenya** and **Kilimall Kenya**, with configurable exports to JSON, CSV, and Google Sheets.

## Features

- **Multi-site scraping** — Supports Jumia Kenya and Kilimall Kenya with site-specific CSS selectors
- **Headless browser automation** — Uses Playwright for reliable, JavaScript-rendered page scraping
- **Anti-detection measures** — Custom user-agent, viewport, headers, and stealth browser launch args
- **Auto-scrolling** — Scrolls to load dynamically rendered products (infinite scroll)
- **Pagination** — Automatically navigates multi-page categories
- **Popup/cookie handling** — Dismisses cookie banners, modals, and dialog popups automatically
- **Retry logic** — Exponential backoff retry on failed scrapes (configurable)
- **Duplicate detection** — Deduplicates products by their URL
- **Data validation** — Validates and sanitizes scraped product data
- **Multiple export formats** — JSON, CSV, and Google Sheets
- **Daily reports** — Generates summary reports with per-site and per-category breakdowns
- **Logging** — Structured logging with Pino (debug/info/warn/error levels)
- **Debug output** — Saves screenshots and HTML snapshots in debug mode
- **Graceful shutdown** — Handles SIGINT/SIGTERM for clean exits

## Tech Stack

| Technology       | Purpose                           |
|------------------|-----------------------------------|
| TypeScript       | Programming language              |
| Playwright       | Browser automation & scraping     |
| Google Sheets API| Cloud spreadsheet export          |
| Pino             | Structured logging                |
| fs-extra         | File system utilities             |
| csv-writer       | CSV file export                   |
| dotenv           | Environment configuration         |
| Jest             | Testing framework                 |
| ESLint           | Code linting                      |
| Prettier         | Code formatting                   |

## Prerequisites

- **Node.js** >= 18.0.0
- **npm** (ships with Node.js)
- A **Google Cloud service account** (optional, for Google Sheets export)

## Installation

```bash
# Clone the repository
git clone https://github.com/Chio-21c/multi-e-commerce-products-scraper.git
cd multi-sites-scrapper

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium

# Copy environment file and configure
cp .env.example .env
```

## Configuration

Edit the `.env` file in the project root:

```env
# Browser Settings
HEADLESS=true                # Run browser in headless mode
SCROLL_COUNT=5               # Number of scrolls per page
REQUEST_TIMEOUT=60000        # Navigation timeout in ms

# Scraping Settings
MAX_RETRIES=3                # Max retry attempts per category
CONCURRENCY=2                # Concurrent operations (reserved)
LOG_LEVEL=info               # Log level: debug | info | warn | error

# Google Sheets API (Optional)
# Leave commented out to export only to local files
# GOOGLE_SHEET_ID=your_spreadsheet_id
# GOOGLE_CLIENT_EMAIL=your-service-account@project.iam.gserviceaccount.com
# GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYourKey\n-----END PRIVATE KEY-----"
```

### Environment Variables

| Variable              | Default      | Description                                   |
|-----------------------|--------------|-----------------------------------------------|
| `HEADLESS`            | `true`       | Run Playwright browser in headless mode       |
| `SCROLL_COUNT`        | `5`          | Number of times to scroll per page            |
| `REQUEST_TIMEOUT`     | `30000`      | Navigation timeout in milliseconds            |
| `MAX_RETRIES`         | `3`          | Maximum retry attempts per category scrape    |
| `CONCURRENCY`         | `2`          | Concurrency level (reserved for future use)   |
| `LOG_LEVEL`           | `info`       | Logging verbosity (`debug`, `info`, `warn`, `error`) |
| `GOOGLE_SHEET_ID`     | —            | Google Spreadsheet ID (optional)              |
| `GOOGLE_CLIENT_EMAIL` | —            | Service account email (optional)              |
| `GOOGLE_PRIVATE_KEY`  | —            | Service account private key (optional)        |

> **Note:** If Google Sheets credentials are not configured, the scraper will still run and export data locally to JSON and CSV files.

## Sites & Categories

### Jumia Kenya
- **Electronics** — `https://www.jumia.co.ke/electronics/`
- **Fashion** — `https://www.jumia.co.ke/category-fashion-by-jumia/`
- **Home Appliances** — `https://www.jumia.co.ke/home-office-appliances/`

### Kilimall Kenya
- **Phones & Accessories** — `https://www.kilimall.co.ke/category/Phones-Accessories`
- **Computers & Accessories** — `https://www.kilimall.co.ke/category/Computers-Accessories`

## Usage

### Development

```bash
# Run with ts-node (watch mode)
npm run dev

# Run with auto-reload
npm run watch
```

### Production

```bash
# Build and start
npm start

# Or build separately then run
npm run build
node dist/index.js
```

### Other Commands

```bash
npm run lint            # Check code style
npm run lint:fix        # Auto-fix code style issues
npm run format          # Format code with Prettier
npm run test            # Run tests
npm run test:coverage   # Run tests with coverage report
npm run clean           # Clean build and output directories
```

## Output

All generated files are saved under the `output/` directory:

| Directory      | Contents                                         |
|----------------|--------------------------------------------------|
| `output/json/` | Structured JSON exports (per site/category)      |
| `output/csv/`  | CSV exports (per site/category)                  |
| `output/reports/` | Daily summary reports (JSON)                 |
| `output/logs/` | Application log files                            |

### JSON Export Format

```json
{
  "site": "Jumia Kenya",
  "category": "Electronics",
  "scrapedAt": "2026-06-22T11:00:00.000Z",
  "totalProducts": 45,
  "products": [
    {
      "id": "a1b2c3d4e5f6g7h8",
      "name": "Smartphone X Pro",
      "currentPrice": "KSh 45,000",
      "oldPrice": "KSh 55,000",
      "discountPercentage": "-18%",
      "rating": "4.5",
      "reviews": "120",
      "availability": "In Stock",
      "category": "Electronics",
      "site": "Jumia Kenya",
      "productUrl": "https://www.jumia.co.ke/smartphone-x-pro...",
      "imageUrl": "https://images.jumia.co.ke/...",
      "scrapedAt": "2026-06-22T11:00:00.000Z"
    }
  ]
}
```

### CSV Columns

| Column           | Description                |
|------------------|----------------------------|
| Product Name     | Product title              |
| Current Price    | Current selling price      |
| Old Price        | Original/discounted price  |
| Discount         | Discount percentage        |
| Rating           | Star rating                |
| Reviews          | Number of reviews          |
| Availability     | Stock status               |
| Category         | Product category           |
| Site             | Source e-commerce site     |
| Product URL      | Link to product page       |
| Image URL        | Link to product image      |
| Scraped At       | Scrape timestamp           |

### Daily Report

A summary report is generated with:

- Total products scraped
- Per-site totals and average prices
- Per-category breakdowns (count, in-stock, out-of-stock, average price)
- Overall average price across all products

## Project Structure

```
multi-sites-scrapper/
├── src/
│   ├── index.ts                     # Application entry point
│   ├── config/
│   │   ├── index.ts                 # Configuration loader & validation
│   │   └── site.config.ts           # Site definitions & CSS selectors
│   ├── scrapers/
│   │   ├── base.scraper.ts          # Abstract base scraper class
│   │   ├── jumia.scraper.ts         # Jumia-specific scraping logic
│   │   └── killimall.scraper.ts     # Kilimall-specific scraping logic
│   ├── services/
│   │   ├── scraper.service.ts       # Orchestrates scraping across sites
│   │   ├── export.service.ts        # JSON, CSV, and report export
│   │   ├── google-sheets.service.ts # Google Sheets integration
│   │   └── logger.service.ts        # Pino logger setup
│   ├── types/
│   │   └── index.ts                 # TypeScript interfaces & types
│   ├── utils/
│   │   ├── browser-pool.ts          # Browser instance manager
│   │   ├── helpers.ts               # Utility functions
│   │   ├── validators.ts            # Data validation & sanitization
│   │   └── index.ts                 # Utils barrel export
│   └── reports/
│       └── report-generator.ts      # Daily report generation
├── output/
│   ├── csv/                         # CSV exports
│   ├── json/                        # JSON exports
│   ├── logs/                        # Application logs
│   └── reports/                     # Summary reports
├── debug-output/                    # Debug screenshots & HTML (debug mode)
├── .env                             # Environment variables
├── .env.example                     # Example environment file
├── package.json                     # Dependencies & scripts
├── tsconfig.json                    # TypeScript configuration
├── service-account.json             # Google service account key
└── README.md                        # This file
```

## Adding a New Site

1. Create a new scraper class in `src/scrapers/` extending `BaseScraper`
2. Implement the `scrapeCurrentPage()` method with site-specific selectors
3. Add the site configuration to `src/config/site.config.ts` (name, URL, categories, CSS selectors)
4. Register the scraper in `src/services/scraper.service.ts`

## Google Sheets Setup (Optional)

1. Create a project on [Google Cloud Console](https://console.cloud.google.com/)
2. Enable the **Google Sheets API**
3. Create a **Service Account** and download the JSON key
4. Share your Google Sheet with the service account email (as Editor)
5. Configure the `.env` file with the spreadsheet ID, client email, and private key

> The scraper creates sheets per site/category and updates a summary sheet automatically.

## Debug Mode

Set `LOG_LEVEL=debug` in `.env` to enable:

- Detailed browser console logging
- Screenshots saved to `debug-output/` on page load and errors
- HTML snapshots saved to `debug-output/`
- Element detection diagnostics

## Error Handling

The scraper includes multiple layers of error resilience:

- **Exponential backoff retry** — Failed category scrapes retry with increasing delays
- **Graceful degradation** — If one site fails, others continue processing
- **Graceful shutdown** — SIGINT/SIGTERM signals trigger clean browser teardown
- **Per-product isolation** — Individual product extraction failures don't abort the entire scrape

## License

MIT