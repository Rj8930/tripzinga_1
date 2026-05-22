async function searchTrip(page, from, to, date) {
  await page.locator('input[placeholder="From"]').fill(from);
  await page.locator('input[placeholder="To"]').fill(to);
  await page.locator('input[type="date"]').fill(date);
  await page.locator('button:has-text("Search")').click();
}

module.exports = { searchTrip };