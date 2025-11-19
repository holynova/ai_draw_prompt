const puppeteer = require('puppeteer');

(async () => {
    const browser = await puppeteer.launch({ headless: false });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    const url = 'https://imageprompt.org/zh/inspiration/animation-illustration/japanese-ukiyo-e';
    console.log(`Navigating to ${url}...`);
    await page.goto(url, { waitUntil: 'networkidle2' });

    // Screenshot
    await page.screenshot({ path: 'debug_detail.png', fullPage: true });
    console.log('Screenshot saved to debug_detail.png');

    // Analyze elements
    const analysis = await page.evaluate(() => {
        const results = [];

        // Look for purple text
        const purpleElements = document.querySelectorAll('[class*="purple"], [class*="primary"]');
        purpleElements.forEach(el => {
            results.push({
                tag: el.tagName,
                class: el.className,
                text: el.textContent.trim().substring(0, 100)
            });
        });

        // Look for paragraphs with substantial text
        const paragraphs = document.querySelectorAll('p');
        paragraphs.forEach(p => {
            if (p.textContent.length > 20) {
                results.push({
                    tag: 'P',
                    class: p.className,
                    text: p.textContent.trim().substring(0, 100)
                });
            }
        });

        return results;
    });

    console.log('Analysis results:', JSON.stringify(analysis, null, 2));

    await browser.close();
})();
