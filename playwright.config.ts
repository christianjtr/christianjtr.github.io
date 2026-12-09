import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4321';

export default defineConfig({
    testDir: './tests/e2e',
    fullyParallel: true,
    reporter: 'list',
    use: {
        baseURL,
        browserName: 'chromium'
    },
    webServer: {
        command: 'pnpm dev --host 127.0.0.1 --port 4321',
        url: `${baseURL}/es/`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000
    }
});
