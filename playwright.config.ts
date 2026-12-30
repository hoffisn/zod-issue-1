import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4174';

export default defineConfig({
    testDir: './tests',
    testMatch: '**/*.spec.ts',
    use: { baseURL },
    webServer: {
        command: 'npm start -- --host 127.0.0.1 --port 4174 --strictPort',
        url: baseURL,
    },
});
