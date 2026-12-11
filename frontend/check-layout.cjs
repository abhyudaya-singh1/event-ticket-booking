/**
 * A local version of the checks tasteskill.dev describes: equal left and right
 * margins, no text within 10px of the edge, enough pictures, no large blank
 * stretch, at the five widths it renders.
 */
const { chromium } = require("playwright");

const BASE = "http://127.0.0.1:5173";
const WIDTHS = [1440, 1024, 820, 768, 390];
const EDGE = 10;

async function measure(page) {
  return page.evaluate((edge) => {
    const vw = window.innerWidth;
    const main = document.querySelector("main");
    const mainRect = main.getBoundingClientRect();

    // Content edges are the outermost painted boxes, not <main>, which spans
    // the viewport and carries the padding inside it.
    let contentLeft = vw;
    let contentRight = 0;
    for (const el of main.querySelectorAll("*")) {
      const rect = el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) continue;
      if (rect.left < contentLeft) contentLeft = rect.left;
      if (rect.right > contentRight) contentRight = rect.right;
    }
    const leftMargin = Math.round(contentLeft);
    const rightMargin = Math.round(vw - contentRight);

    const offenders = [];
    for (const el of document.querySelectorAll("main *")) {
      const hasOwnText = [...el.childNodes].some(
        (node) => node.nodeType === 3 && node.textContent.trim().length > 0,
      );
      if (!hasOwnText) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (rect.left < edge - 0.5 || rect.right > vw - edge + 0.5) {
        offenders.push({
          text: el.textContent.trim().slice(0, 32),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
        });
      }
    }

    const images = [...document.querySelectorAll("main img")].filter((img) => {
      const rect = img.getBoundingClientRect();
      return rect.width > 24 && rect.height > 24 && img.complete;
    }).length;

    const rects = [...document.querySelectorAll("main *")]
      .map((el) => el.getBoundingClientRect())
      .filter((rect) => rect.height > 0 && rect.width > 0)
      .sort((a, b) => a.top - b.top);
    let gap = 0;
    let cursor = mainRect.top;
    for (const rect of rects) {
      if (rect.top > cursor) gap = Math.max(gap, rect.top - cursor);
      cursor = Math.max(cursor, rect.bottom);
    }

    return {
      leftMargin,
      rightMargin,
      offenders: offenders.slice(0, 4),
      imageCount: images,
      largestGap: Math.round(gap),
    };
  }, EDGE);
}

(async () => {
  const browser = await chromium.launch();
  const results = [];

  for (const width of WIDTHS) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();

    await page.goto(`${BASE}/login`);
    await page.waitForSelector("text=Welcome back");
    await page.waitForTimeout(300);
    results.push({ width, path: "/login", ...(await measure(page)) });

    await page.fill('input[type="email"]', "admin@tickets.dev");
    await page.fill('input[type="password"]', "Admin@12345");
    await page.click('button[type="submit"]');
    await page.waitForSelector("text=Upcoming events");
    await page.waitForTimeout(900);
    results.push({ width, path: "/", ...(await measure(page)) });

    await page.goto(`${BASE}/admin`);
    await page.waitForSelector("text=Manage events");
    await page.waitForTimeout(600);
    results.push({ width, path: "/admin", ...(await measure(page)) });

    await context.close();
  }

  console.log("width path    left right  imgs  gap  edge-text");
  let fails = 0;
  let warns = 0;
  for (const r of results) {
    const marginSkew = Math.abs(r.leftMargin - r.rightMargin);
    const edgeFail = r.offenders.length > 0;
    const gapWarn = r.largestGap > 320;
    const marginWarn = marginSkew > 1;
    if (edgeFail) fails += 1;
    if (gapWarn || marginWarn) warns += 1;
    console.log(
      [
        String(r.width).padEnd(5),
        r.path.padEnd(8),
        String(r.leftMargin).padStart(4),
        String(r.rightMargin).padStart(5),
        String(r.imageCount).padStart(5),
        String(r.largestGap).padStart(5),
        edgeFail ? `FAIL ${JSON.stringify(r.offenders)}` : "ok",
        marginWarn ? "(margins skew)" : "",
        gapWarn ? "(blank gap)" : "",
      ].join(" "),
    );
  }
  console.log(`\n${fails} FAIL, ${warns} WARN`);
  await browser.close();
  process.exit(fails > 0 ? 1 : 0);
})().catch((error) => {
  console.error("FAILED", error.message);
  process.exit(2);
});
