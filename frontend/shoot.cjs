const { chromium } = require("playwright");

const BASE = "http://127.0.0.1:5173";
const OUT = "/home/sandbox/event-ticket-booking/screenshots";

async function shot(page, name) {
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log("shot", name);
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  await page.goto(`${BASE}/login`);
  await page.waitForSelector("text=Welcome back");
  await shot(page, "01-login");

  await page.click("text=Create an account");
  await page.waitForSelector("text=Create your account");
  await page.fill('input[type="text"]', "Abhyudaya Singh");
  await page.fill('input[type="email"]', "abhyudaya@example.com");
  await page.fill('input[type="password"]', "Password123");
  await shot(page, "02-register");
  await page.click('button[type="submit"]');
  await page.waitForSelector("text=Upcoming events");
  await page.waitForTimeout(1200);
  await shot(page, "03-events");

  await page.fill('input[aria-label="Search by name"]', "rock");
  await page.waitForTimeout(1200);
  await shot(page, "04-search-filter");
  await page.click("text=Clear filters");
  await page.waitForTimeout(1000);

  await page.locator('button:has-text("Book tickets")').first().click();
  await page.waitForSelector('div[role="dialog"]');
  await page.fill('div[role="dialog"] input[type="number"]', "3");
  await shot(page, "05-book-dialog");
  await page.click('button:has-text("Confirm booking")');
  await page.waitForTimeout(1500);
  await shot(page, "06-booking-confirmed");

  await page.locator('button:has-text("Book tickets")').nth(1).click();
  await page.waitForSelector('div[role="dialog"]');
  await page.click('button:has-text("Confirm booking")');
  await page.waitForTimeout(1500);

  await page.click('a[href="/bookings"]');
  await page.waitForSelector("text=My bookings");
  await page.waitForTimeout(1000);
  await shot(page, "07-my-bookings");

  await page.locator('button:has-text("Cancel booking")').first().click();
  await page.waitForTimeout(1200);
  await shot(page, "08-booking-cancelled");

  await page.click("text=Sign out");
  await page.waitForSelector("text=Welcome back");
  await page.fill('input[type="email"]', "admin@tickets.dev");
  await page.fill('input[type="password"]', "Admin@12345");
  await page.click('button[type="submit"]');
  await page.waitForSelector("text=Upcoming events");
  await page.click('a[href="/admin"]');
  await page.waitForSelector("text=Manage events");
  await page.waitForTimeout(1000);
  await shot(page, "09-admin");

  await page.locator('button:has-text("Add seats")').first().click();
  await shot(page, "10-admin-add-seats");

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const mpage = await mobile.newPage();
  await mpage.goto(`${BASE}/login`);
  await mpage.fill('input[type="email"]', "abhyudaya@example.com");
  await mpage.fill('input[type="password"]', "Password123");
  await mpage.click('button[type="submit"]');
  await mpage.waitForSelector("text=Upcoming events");
  await mpage.waitForTimeout(1200);
  await mpage.screenshot({ path: `${OUT}/11-mobile-events.png` });
  console.log("shot 11-mobile-events");

  await browser.close();
})().catch((error) => {
  console.error("FAILED", error.message);
  process.exit(1);
});
