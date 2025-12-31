const axios = require('axios');

// In-memory DP for demo (Use SQLite/Mongo in real app)
let historyDB = [];

const PROVIDERS = {
    COBALT: 'https://api.cobalt.tools/api/json',
};

exports.downloadMedia = async (req, res) => {
    const { url, type = 'video' } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    console.log(`[API] Processing: ${url} [${type}]`);

    try {
        // Strategy 1: Cobalt
        // Docs: https://github.com/imputnet/cobalt/blob/current/docs/api.md
        const payload = {
            url: url,
        };

        if (type === 'audio') {
            payload.isAudioOnly = true;
        }

        const response = await axios.post(PROVIDERS.COBALT, payload, {
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        });

        const data = response.data;

        if (data.status === 'error') {
            // Cobalt specific error handling
            throw new Error(data.text || 'Provider returned error status');
        }

        // --- SAVE TO HISTORY (Mock DB) ---
        const historyItem = {
            id: Date.now().toString(),
            url: url,
            timestamp: new Date().toISOString(),
            status: 'success',
            title: data.filename || (type === 'audio' ? 'Audio File' : 'Video File'),
            type: type
        };
        historyDB.unshift(historyItem);
        if (historyDB.length > 50) historyDB.pop();

        return res.json({
            success: true,
            provider: 'cobalt',
            data: data
        });

    } catch (error) {
        console.error('[API] Download Failed:', error.message);
        if (error.response) console.error(error.response.data);

        // Log Error Failure
        historyDB.unshift({
            id: Date.now().toString(),
            url: url,
            timestamp: new Date().toISOString(),
            status: 'failed',
            error: error.message
        });

        let userMsg = 'Failed to download media.';
        if (error.message.includes('private')) userMsg = 'Media is private or unavailable.';

        return res.status(500).json({
            success: false,
            error: userMsg + ' (Provider Error)'
        });
    }
};

exports.getHistory = (req, res) => {
    res.json({
        success: true,
        count: historyDB.length,
        history: historyDB
    });
};

exports.deleteHistoryItem = (req, res) => {
    const { id } = req.params;
    const initialLen = historyDB.length;
    historyDB = historyDB.filter(item => item.id !== id);

    if (historyDB.length === initialLen) {
        return res.status(404).json({ success: false, error: 'Item not found' });
    }

    res.json({ success: true, message: 'Deleted' });
};

exports.clearHistory = (req, res) => {
    historyDB = [];
    res.json({ success: true, message: 'History cleared' });
};
