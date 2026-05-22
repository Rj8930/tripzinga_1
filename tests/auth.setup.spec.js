import { test } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

test('Save login session', async ({ page }) => {

  test.setTimeout(300000);

  console.log("🌐 Opening:", process.env.BASE_URL);

  await page.goto(process.env.BASE_URL, {
    waitUntil: 'load',
    timeout: 120000
  });

  // 🔹 extra wait for Angular app
  await page.waitForTimeout(10000);

  // 🔹 wait login button visible
  const loginBtn = page.getByRole('button', {
    name: /log in/i
  });

  await loginBtn.waitFor({
    state: 'visible',
    timeout: 60000
  });

  await loginBtn.click();

  console.log("🔐 Login popup opened");

  // 🔹 fill credentials
  const emailInput = page.locator(
    'input[type="email"], input[type="text"]'
  ).first();

  const passwordInput = page.locator(
    'input[type="password"]'
  );

  await emailInput.fill(process.env.USER_EMAIL);
  await passwordInput.fill(process.env.USER_PASSWORD);

  // 🔹 login
  await Promise.all([
    page.waitForResponse(res =>
      res.url().toLowerCase().includes('login') ||
      res.url().toLowerCase().includes('auth')
    ),
    page.locator('form')
      .getByRole('button', { name: /^log in$/i })
      .click()
  ]);

  console.log("✅ Login API success");

  // 🔹 wait after login
  await page.waitForTimeout(15000);

  // 🔹 save session
  await page.context().storageState({
    path: 'auth.json'
  });

  console.log("💾 Session saved successfully");
});