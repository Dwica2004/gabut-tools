const puppeteer = require('puppeteer');

let browser;

async function getBrowser() {
    if (!browser) {
        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
    }
    return browser;
}

exports.captureScreenshot = async (req, res) => {
    const { url, type = 'screenshot' } = req.body; // type: screenshot / og

    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    try {
        const browserInstance = await getBrowser();
        const page = await browserInstance.newPage();

        // Set viewport mostly for screenshot size
        await page.setViewport({ width: 1200, height: 630 }); // OG Image standard size

        await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

        let buffer;
        if (type === 'og') {
            // Logic to find OG image? Or just screenshot the page as if it's a preview?
            // "OG Image Generator" usually means CREATING an OG image for the page, or PREVIEWING what it looks like?
            // User said: "Output: Screenshot landing page, OG image preview".
            // Let's implement taking a screenshot of the visible area (1200x630) which acts as an OG preview card.
            buffer = await page.screenshot({ type: 'png' });
        } else {
            // Full page or standard screenshot
            buffer = await page.screenshot({ fullPage: false, type: 'png' });
        }

        await page.close();

        const base64Data = `data:image/png;base64,${buffer.toString('base64')}`;

        res.json({
            success: true,
            data: base64Data
        });

    } catch (error) {
        console.error("Screenshot Failed:", error);
        // If browser crashes, reset it
        if (browser) {
            try { await browser.close(); } catch (e) { }
            browser = null;
        }
        res.status(500).json({
            success: false,
            error: "Failed to capture screenshot: " + error.message
        });
    }
};
