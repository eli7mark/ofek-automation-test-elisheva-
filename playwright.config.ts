
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
workers: 2,
  forbidOnly: !!process.env.CI,

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'results.xml' }],
  ],

  use: {
    channel: 'chrome',
    baseURL: process.env.BASE_URL || 'https://ofek-forms-k83.perfectsquid64.chatgpt.site/',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
});
