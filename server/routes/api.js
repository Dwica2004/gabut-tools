const express = require('express');
const router = express.Router();
const downloadController = require('../controllers/downloadController');
const infoController = require('../controllers/infoController');
const upscaleController = require('../controllers/upscaleController');
const screenshotController = require('../controllers/screenshotController');
const axios = require('axios');

// --- DOWNLOAD ROUTES ---

// GET /api/info - Get metadata
router.get('/info', infoController.getMediaInfo);

// POST /api/download - Request a download
router.post('/download', downloadController.downloadMedia);

// POST /api/upscale - Upscale image
router.post('/upscale', upscaleController.upscaleImage);

// POST /api/screenshot - Capture Web Screenshot
router.post('/screenshot', screenshotController.captureScreenshot);

// GET /api/history - Get download history
router.get('/history', downloadController.getHistory);

// DELETE /api/history/:id - Delete single item
router.delete('/history/:id', downloadController.deleteHistoryItem);

// DELETE /api/history - Clear all
router.delete('/history', downloadController.clearHistory);


// --- UTILITY ROUTES ---

// GET /api/proxy-image
router.get('/proxy-image', async (req, res) => {
    const { url } = req.query;
    if (!url) return res.status(400).send('No URL');
    try {
        const response = await axios.get(url, { responseType: 'stream' });
        response.data.pipe(res);
    } catch (e) {
        res.status(500).send('Failed to proxy image');
    }
});

module.exports = router;
