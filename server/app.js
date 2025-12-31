const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(morgan('dev'));

// PROXY IMAGE ENDPOINT (Moved up for clarity in docs)
app.get('/api/proxy-image', async (req, res) => {
    const { url } = req.query;
    if (!url) return res.status(400).send('No URL');
    try {
        const response = await axios.get(url, { responseType: 'stream' });
        response.data.pipe(res);
    } catch (e) {
        res.status(500).send('Failed to proxy image');
    }
});

// API DOCS (Moved to Variable for Cleaner Code)
const apiDocsHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GABUT API Ref</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg: #a29bfe;
            --text: #000000;
            --card: #ffffff;
            --border: 3px solid #000000;
            --shadow: 5px 5px 0px #000000;
            --shadow-hover: 2px 2px 0px #000000;
            
            --color-1: #55efc4;
            --color-2: #ffeaa7;
            --color-3: #ff7675;
            --color-4: #74b9ff;
        }

        * { box-sizing: border-box; }
        
        body { 
            background-color: var(--bg); 
            color: var(--text); 
            font-family: 'Space Grotesk', sans-serif; 
            margin: 0; 
            padding: 40px 20px;
            background-image: radial-gradient(#000 1px, transparent 1px);
            background-size: 20px 20px;
        }

        .container { 
            max-width: 1000px; 
            margin: 0 auto; 
        }

        header { 
            background: var(--card);
            border: var(--border);
            box-shadow: var(--shadow);
            padding: 40px;
            margin-bottom: 60px;
            text-align: center;
            border-radius: 0;
        }

        h1 { 
            font-size: 4rem; 
            margin: 0; 
            text-transform: uppercase; 
            line-height: 1;
            font-weight: 900;
            text-shadow: 3px 3px 0px var(--color-4);
        }

        .badge {
            background: #000;
            color: #fff;
            padding: 5px 15px;
            font-size: 1rem;
            vertical-align: middle;
            margin-left: 15px;
            transform: rotate(-5deg);
            display: inline-block;
        }

        .btn {
            display: inline-block;
            background: var(--color-1);
            color: #000;
            border: var(--border);
            padding: 15px 30px;
            font-weight: 700;
            text-decoration: none;
            text-transform: uppercase;
            margin-top: 20px;
            box-shadow: var(--shadow);
            transition: all 0.1s;
            cursor: pointer;
        }
        .btn:hover {
            box-shadow: var(--shadow-hover);
            transform: translate(3px, 3px);
        }
        .btn:active {
            box-shadow: none;
            transform: translate(5px, 5px);
        }

        .section { margin-bottom: 40px; }
        .section-title {
            font-size: 2rem;
            background: #000;
            color: #fff;
            display: inline-block;
            padding: 10px 20px;
            border: var(--border); /* actually 0 border if bg is black */
            box-shadow: var(--shadow);
            margin-bottom: 30px;
            transform: rotate(-1deg);
        }

        .endpoint {
            background: var(--card);
            border: var(--border);
            box-shadow: var(--shadow);
            margin-bottom: 30px;
            transition: transform 0.2s;
        }
        .endpoint:hover {
           transform: translate(-2px, -2px);
           box-shadow: 7px 7px 0px #000;
        }

        .ep-header { 
            padding: 20px; 
            border-bottom: var(--border);
            display: flex; 
            align-items: center; 
            gap: 20px;
            background: #f9f9f9;
        }

        .method { 
            font-weight: 900; 
            padding: 8px 15px; 
            border: var(--border);
            box-shadow: 3px 3px 0px #000;
            font-size: 1rem;
            min-width: 100px;
            text-align: center;
            text-transform: uppercase;
        }
        .POST { background: var(--color-1); }
        .GET { background: var(--color-4); }
        .DELETE { background: var(--color-3); }

        .path { 
            font-family: 'Space Grotesk', monospace; 
            font-size: 1.2rem; 
            font-weight: 700;
            flex-grow: 1;
        }

        .ep-body { padding: 30px; }
        
        p { margin-top: 0; font-size: 1.1rem; line-height: 1.6; }

        table { width: 100%; border-collapse: collapse; margin-top: 20px; border: var(--border); }
        th { text-align: left; background: #000; color: #fff; padding: 15px; border-right: 1px solid #fff; }
        td { padding: 15px; border-bottom: 2px solid #000; border-right: 2px solid #000; }
        
        .code-block {
            background: #000;
            color: #0f0; /* Matrix green */
            padding: 20px;
            border: var(--border);
            overflow-x: auto;
            font-family: 'Courier New', monospace;
            margin-top: 20px;
            position: relative;
        }
        .code-block::before {
            content: "EXAMPLE";
            position: absolute;
            top: 0;
            right: 0;
            background: #fff;
            color: #000;
            padding: 2px 10px;
            font-size: 0.7rem;
            font-weight: bold;
        }

        footer {
            text-align: center;
            margin-top: 80px;
            font-weight: bold;
            background: #000;
            color: #fff;
            padding: 20px;
            border: var(--border);
            box-shadow: var(--shadow);
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>GABUT API <span class="badge">V1.0</span></h1>
            <p>The Ultimate Media Processing Backend. Brutally Simple.</p>
            <a href="http://localhost:5173" class="btn">Back to App</a>
        </header>

        <div class="section">
            <h2 class="section-title">Media Tools</h2>

            <!-- INFO -->
            <div class="endpoint">
                <div class="ep-header">
                    <span class="method GET">GET</span>
                    <span class="path">/api/info</span>
                </div>
                <div class="ep-body">
                    <p>Fetch metadata for a given URL (Title, Thumbnail, Platform detection).</p>
                    <table>
                        <tr><th>Query Param</th><th>Type</th><th>Description</th></tr>
                        <tr><td>url</td><td>string</td><td>Target URL to inspect.</td></tr>
                    </table>
                    <div class="code-block">
curl "http://localhost:3000/api/info?url=https://youtu.be/..."
                    </div>
                </div>
            </div>

            <!-- DOWNLOAD -->
            <div class="endpoint">
                <div class="ep-header">
                    <span class="method POST">POST</span>
                    <span class="path">/api/download</span>
                </div>
                <div class="ep-body">
                    <p>Generate download links for Video or Audio from supported social platforms.</p>
                    <table>
                        <tr><th>Body Key</th><th>Type</th><th>Description</th></tr>
                        <tr><td>url</td><td>string</td><td><b>Required.</b> Social media post URL.</td></tr>
                        <tr><td>type</td><td>string</td><td>'video' (default) or 'audio'.</td></tr>
                    </table>
                    <div class="code-block">
curl -X POST http://localhost:3000/api/download \\
-H "Content-Type: application/json" \\
-d '{"url": "...", "type": "video"}'
                    </div>
                </div>
            </div>

            <!-- PROXY IMAGE -->
            <div class="endpoint">
                <div class="ep-header">
                    <span class="method GET">GET</span>
                    <span class="path">/api/proxy-image</span>
                </div>
                <div class="ep-body">
                    <p>Proxy image requests to bypass CORS restrictions.</p>
                    <table>
                        <tr><th>Query Param</th><th>Type</th><th>Description</th></tr>
                        <tr><td>url</td><td>string</td><td>Image URL to proxy.</td></tr>
                    </table>
                </div>
            </div>
        </div>

        <div class="section">
            <h2 class="section-title">Processing (Heavy)</h2>

            <!-- UPSCALE -->
            <div class="endpoint">
                <div class="ep-header">
                    <span class="method POST">POST</span>
                    <span class="path">/api/upscale</span>
                </div>
                <div class="ep-body">
                    <p>Upscale an image by 2x or 4x using server-side Lanczos resampling.</p>
                    <table>
                        <tr><th>Body Key</th><th>Type</th><th>Description</th></tr>
                        <tr><td>image</td><td>string</td><td><b>Required.</b> Base64 encoded image data.</td></tr>
                        <tr><td>factor</td><td>number</td><td>Upscale factor (e.g. 2).</td></tr>
                    </table>
                    <div class="code-block">
POST /api/upscale
{
  "image": "data:image/png;base64,iVBORw0KG...",
  "factor": 2
}
                    </div>
                </div>
            </div>

            <!-- SCREENSHOT -->
            <div class="endpoint">
                <div class="ep-header">
                    <span class="method POST">POST</span>
                    <span class="path">/api/screenshot</span>
                </div>
                <div class="ep-body">
                    <p>Capture a website screenshot using Headless Chrome (Puppeteer).</p>
                    <table>
                        <tr><th>Body Key</th><th>Type</th><th>Description</th></tr>
                        <tr><td>url</td><td>string</td><td>Target website URL.</td></tr>
                        <tr><td>type</td><td>string</td><td>'screenshot' (default) or 'og'.</td></tr>
                    </table>
                </div>
            </div>
        </div>

        <div class="section">
            <h2 class="section-title">History</h2>

            <!-- HISTORY LIST -->
            <div class="endpoint">
                <div class="ep-header">
                    <span class="method GET">GET</span>
                    <span class="path">/api/history</span>
                </div>
                <div class="ep-body">
                    <p>Retrieve the last 50 processed items from in-memory database.</p>
                </div>
            </div>

            <!-- HISTORY DELETE -->
            <div class="endpoint">
                <div class="ep-header">
                    <span class="method DELETE">DELETE</span>
                    <span class="path">/api/history/:id</span>
                </div>
                <div class="ep-body">
                    <p>Remove a specific item from history.</p>
                </div>
            </div>

            <!-- HISTORY CLEAR -->
            <div class="endpoint">
                <div class="ep-header">
                    <span class="method DELETE">DELETE</span>
                    <span class="path">/api/history</span>
                </div>
                <div class="ep-body">
                    <p>Wipe all history data.</p>
                </div>
            </div>
        </div>

        <footer>
            GABUT SERVER // NODE.JS // EXPRESS
        </footer>
    </div>
</body>
</html>
`;

// API DOCS ROUTE
app.get(['/api', '/api/docs'], (req, res) => {
    res.send(apiDocsHtml);
});

// Security headers for SharedArrayBuffer (required for client-side WASM like ffmpeg/onnx)
app.use((req, res, next) => {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
    next();
});

// Static files (frontend)
app.use(express.static(path.join(__dirname, '../dist')));

// --- API ROUTES ---
const apiRoutes = require('./routes/api');
app.use('/api', apiRoutes);

// Build Handler for production (fallback)
app.use((req, res) => {
    const buildPath = path.join(__dirname, '../dist/index.html');

    // If Frontend Build exists, serve it (Production Mode)
    if (require('fs').existsSync(buildPath)) {
        res.sendFile(buildPath);
    } else {
        // Development Mode / Backend Only Mode -> Serve Index Page with Docs Link
        if (req.path === '/' || req.path === '/index.html') {
            res.send(apiDocsHtml);
        } else {
            res.status(404).send('Not Found');
        }
    }
});

// Conditional Listen for Serverless
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

module.exports = app;
