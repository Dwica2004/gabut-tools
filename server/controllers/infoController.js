const axios = require('axios');
const cheerio = require('cheerio');

exports.getMediaInfo = async (req, res) => {
    const { url } = req.query;

    if (!url) return res.status(400).json({ error: 'URL is required' });

    try {
        // Simple User-Agent to avoid some bot blocks
        const userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

        const response = await axios.get(url, {
            headers: { 'User-Agent': userAgent },
            timeout: 5000
        });

        const html = response.data;
        const $ = cheerio.load(html);

        const title = $('meta[property="og:title"]').attr('content') || $('title').text() || 'Unknown Title';
        const thumbnail = $('meta[property="og:image"]').attr('content') || '';
        const siteName = $('meta[property="og:site_name"]').attr('content') || new URL(url).hostname;

        // Detect platform roughly
        let platform = 'unknown';
        if (url.includes('youtube') || url.includes('youtu.be')) platform = 'youtube';
        else if (url.includes('tiktok')) platform = 'tiktok';
        else if (url.includes('instagram')) platform = 'instagram';
        else if (url.includes('twitter') || url.includes('x.com')) platform = 'twitter';

        res.json({
            success: true,
            data: {
                title: title.substring(0, 100), // Limit length
                thumbnail,
                siteName,
                platform
            }
        });

    } catch (error) {
        console.error('Info Fetch Error:', error.message);
        // Even if info fetch fails, we return success so the user can still try to download blindly
        res.json({
            success: true,
            data: {
                title: url,
                thumbnail: '',
                siteName: 'Unknown',
                platform: 'unknown'
            }
        });
    }
};
