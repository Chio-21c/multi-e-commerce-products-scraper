import { Browser } from 'playwright';
export declare class BrowserPool {
    private browsers;
    private currentIndex;
    getBrowser(): Promise<Browser>;
    private initializePool;
    closeAll(): Promise<void>;
}
//# sourceMappingURL=browser-pool.d.ts.map