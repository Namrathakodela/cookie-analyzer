const puppeteer = require("puppeteer");
const { isBlockedRequestUrl } = require("./urlValidator");

async function fetchCookies(url) {
  let browser;

  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage"
      ]
    });

    const page = await browser.newPage();

    page.setDefaultNavigationTimeout(30000);
    page.setDefaultTimeout(30000);

    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
        "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );

    await page.setRequestInterception(true);

    page.on("request", (request) => {
      const requestUrl = request.url();

      if (isBlockedRequestUrl(requestUrl)) {
        request.abort().catch(() => {});
        return;
      }

      request.continue().catch(() => {});
    });

    await page.goto(url, {
      waitUntil: "networkidle2",
      timeout: 30000
    });

    await new Promise((resolve) => setTimeout(resolve, 1500));

    const cookies = await page.cookies();

    return cookies || [];
  } catch (error) {
    throw new Error(`Failed to fetch cookies: ${error.message}`);
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}

module.exports = {
  fetchCookies
};
