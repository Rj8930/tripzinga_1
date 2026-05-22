module.exports = {
  testDir: './tests',
  workers: 1,

  reporter: [
    ['html', { open: 'never' }], // ✅ generate HTML report
    ['list']                      // console output
  ],

  use: {
    headless: false,

    // 🔥 optional but recommended
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
  },
};