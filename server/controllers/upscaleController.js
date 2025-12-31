// Safe import to prevent server crash if tfjs-node is missing
let Upscaler;
try {
    Upscaler = require('upscaler/node');
} catch (e) {
    console.warn("Upscaler/Node dependency missing. Upscaling will fail.");
}
// upscaler/node is the specific entry point for Node.js
const sharp = require('sharp');

const fs = require('fs');
const path = require('path');

// Helper to save base64 to temp file (if needed) or buffer
function decodeBase64Image(dataString) {
    const matches = dataString.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
        throw new Error('Invalid input string');
    }
    return Buffer.from(matches[2], 'base64');
}

exports.upscaleImage = async (req, res) => {
    const { image, factor = 2 } = req.body;

    if (!image) {
        return res.status(400).json({ error: 'Image data required (base64)' });
    }

    console.log(`[API] Processing Image... Scale: ${factor}x (High-Quality Lanczos)`);

    try {
        const inputBuffer = decodeBase64Image(image);

        // Get metadata to know current dimensions
        const metadata = await sharp(inputBuffer).metadata();
        const newWidth = Math.round(metadata.width * factor);

        // Upscale using Lanczos3 (Best resampling algorithm for sharpness)
        // It's not "AI Generation", but it's the standard for high-end photo editing software
        const outputBuffer = await sharp(inputBuffer)
            .resize({
                width: newWidth,
                kernel: sharp.kernel.lanczos3
            })
            // Sharpen slightly to simulate "Detail enhancement"
            .sharpen({
                sigma: 1.5,
                m1: 1.0,
                m2: 0.5
            })
            .toFormat('png')
            .toBuffer();

        const base64Data = `data:image/png;base64,${outputBuffer.toString('base64')}`;

        res.json({
            success: true,
            data: base64Data
        });

    } catch (error) {
        console.error("Processing Failed:", error);
        res.status(500).json({
            success: false,
            error: "Image Processing Failed: " + error.message
        });
    }
};
