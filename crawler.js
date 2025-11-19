const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
    const browser = await puppeteer.launch({ headless: false }); // Use headless: false to see what's happening
    const page = await browser.newPage();

    // Set viewport to a reasonable size
    await page.setViewport({ width: 1280, height: 800 });

    const results = [];

    try {
        console.log('Navigating to homepage...');
        await page.goto('https://imageprompt.org/zh/inspiration', { waitUntil: 'networkidle2' });

        // 1. Find Groups
        console.log('Finding groups...');
        const groupLinks = await page.evaluate(() => {
            const links = Array.from(document.querySelectorAll("a.text-gray-500.hover\\:text-primary[href^='/zh/inspiration/']"));
            return links.map(link => ({
                name: link.previousSibling ? link.previousSibling.textContent.trim() : 'Unknown Group',
                url: link.href
            })).filter(g => g.name); // Filter out empty names if any
        });

        console.log(`Found ${groupLinks.length} groups.`);

        // Iterate all groups
        for (const group of groupLinks) {
            console.log(`Processing group: ${group.name} (${group.url})`);
            await page.goto(group.url, { waitUntil: 'networkidle2' });

            // 2. Find Styles
            const styleLinks = await page.evaluate(() => {
                const currentPath = window.location.pathname;
                const links = Array.from(document.querySelectorAll(`a[href^='${currentPath}/']`));
                return links.map(link => {
                    const nameElement = link.querySelector('span') || link;
                    return {
                        name: nameElement.textContent.trim(),
                        url: link.href
                    };
                });
            });

            console.log(`Found ${styleLinks.length} styles in ${group.name}.`);

            for (const style of styleLinks) {
                console.log(`  Processing style: ${style.name} (${style.url})`);
                await page.goto(style.url, { waitUntil: 'networkidle2' });

                // 3. Find Prompt
                const promptText = await page.evaluate(() => {
                    // User provided specific selector: span.text-primary.font-bold.text-base.max-w-5xl
                    const el = document.querySelector('span.text-primary.font-bold.text-base.max-w-5xl');
                    if (el) {
                        return el.textContent.trim();
                    }
                    return null;
                });

                if (promptText) {
                    console.log(`    Found prompt: ${promptText.substring(0, 50)}...`);
                    results.push({
                        group: group.name,
                        style: style.name,
                        prompt: promptText
                    });
                } else {
                    console.log(`    WARNING: No prompt found for ${style.name}`);
                }

                // Optional: Add a small delay to avoid being blocked
                await new Promise(r => setTimeout(r, 1000));
            }
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await browser.close();

        // Save results
        fs.writeFileSync('prompts.json', JSON.stringify(results, null, 2));
        console.log(`Saved ${results.length} prompts to prompts.json`);
    }
})();
