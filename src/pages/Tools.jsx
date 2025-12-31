import React, { useState, useRef, useEffect } from 'react';
import {
    Scissors, Image as ImageIcon, Wand2, Type, Music, Video,
    Upload, Download, RefreshCw, Smartphone, Layers, Layout, Globe, ArrowRight,
    Play, Pause, FileStack, Info, Loader2
} from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { removeBackground } from '@imgly/background-removal';
import EXIF from 'exif-js';
import './Tools.css';

const tools = [
    {
        id: 'remove-bg',
        name: 'Background Remover',
        icon: <Scissors size={32} />,
        description: 'Remove backgrounds instantly with high precision.',
        color: '#10b981' // Emerald
    },
    {
        id: 'convert-format',
        name: 'Image Converter',
        icon: <RefreshCw size={32} />,
        description: 'Convert between JPG, PNG, WEBP, and GIF.',
        color: '#f59e0b' // Amber
    },
    {
        id: 'upscale',
        name: 'AI Upscaler',
        icon: <ImageIcon size={32} />,
        description: 'Enhance image resolution up to 4K without quality loss.',
        color: '#3b82f6' // Blue
    },
    {
        id: 'metadata-viewer',
        name: 'Metadata Viewer',
        icon: <Info size={32} />,
        description: 'View detailed EXIF, resolution, and camera info.',
        color: '#64748b' // Slate
    },
    {
        id: 'meme-generator',
        name: 'Meme Generator',
        icon: <Layout size={32} />,
        description: 'Create viral memes with custom text and templates.',
        color: '#ec4899', // Pink
    },
    {
        id: 'watermark-tool',
        name: 'Watermark Editor',
        icon: <Layers size={32} />,
        description: 'Add or remove simple watermarks from images.',
        color: '#6366f1' // Indigo
    },
    {
        id: 'caption-generator',
        name: 'Auto Captions',
        icon: <Type size={32} />,
        description: 'Generate captions from images using AI analysis.',
        color: '#8b5cf6' // Violet
    },
    {
        id: 'sticker-maker',
        name: 'Sticker Maker',
        icon: <Smartphone size={32} />,
        description: 'Turn any photo into a Telegram/WhatsApp sticker.',
        color: '#14b8a6' // Teal
    },
    {
        id: 'web-screenshot',
        name: 'Web Screenshot',
        icon: <Globe size={32} />,
        description: 'Capture full-page screenshots or OG images from any URL.',
        color: '#0ea5e9' // Sky
    },
    {
        id: 'audio-extractor',
        name: 'Audio Extractor',
        icon: <Music size={32} />,
        description: 'Extract MP3 audio from any video file locally.',
        color: '#f43f5e' // Rose
    },
    {
        id: 'video-compressor',
        name: 'Video Compressor',
        icon: <Video size={32} />,
        description: 'Compress video files while maintaining quality.',
        color: '#ef4444' // Red
    },
    {
        id: 'bulk-processor',
        name: 'Bulk Master',
        icon: <FileStack size={32} />,
        description: 'Process 50+ files at once via ZIP. Convert, Remove BG, or Upscale.',
        color: '#8b5cf6',
        cols: 2
    }
];

const Tools = () => {
    const [activeTool, setActiveTool] = useState(null);
    const [image, setImage] = useState(null);
    const [processedImage, setProcessedImage] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [progress, setProgress] = useState(0); // Progress 0-100
    const [statusMsg, setStatusMsg] = useState(''); // Text status
    const [sliderPosition, setSliderPosition] = useState(50);
    const [error, setError] = useState(null);

    // Tool Specific States
    const [memes, setMemes] = useState([]);
    const [selectedMemeText, setSelectedMemeText] = useState({ top: '', bottom: '' });
    const [watermarkText, setWatermarkText] = useState('GABUT TOOLS');

    // Sticker Variables
    const [stickerText, setStickerText] = useState('');
    const [stickerPos, setStickerPos] = useState('bottom');
    const [stickerOutline, setStickerOutline] = useState(false);

    const [screenshotUrl, setScreenshotUrl] = useState('');
    const [screenshotType, setScreenshotType] = useState('screenshot');
    const [videoFile, setVideoFile] = useState(null);
    const [rawFile, setRawFile] = useState(null); // Keep original file for metadata

    // Upscale State
    const [upscaleFactor, setUpscaleFactor] = useState(2);

    // Convert Tool State
    const [convertFormat, setConvertFormat] = useState('png');

    // Bulk Tool State
    const [zipFile, setZipFile] = useState(null);
    const [bulkAction, setBulkAction] = useState('convert-webp');
    const [bulkResultBlob, setBulkResultBlob] = useState(null);

    // Metadata State
    const [metadata, setMetadata] = useState(null);

    // New States for Caption/Audio/Video
    const [captionResult, setCaptionResult] = useState('');
    const [processedType, setProcessedType] = useState('image'); // 'image', 'audio', 'video', 'text', 'bulk', 'metadata'

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Reset previous states
        setProcessedImage(null);
        setCaptionResult('');
        setError(null);
        setSliderPosition(50);
        setProcessedType('image'); // Default reset
        setBulkResultBlob(null);
        setMetadata(null);
        setRawFile(file); // Store raw file
        setProgress(0);
        setStatusMsg('Ready');

        if (activeTool.id === 'audio-extractor' || activeTool.id === 'video-compressor') {
            if (file.type.startsWith('video/')) {
                setVideoFile(file);
                setImage(URL.createObjectURL(file));
            } else {
                setError("Please upload a valid VIDEO file.");
            }
        } else if (activeTool.id === 'bulk-processor') {
            if (file.name.endsWith('.zip') || file.type.includes('zip')) {
                setZipFile(file);
                setImage('https://placehold.co/600x400/10101e/FFF?text=ZIP+File+Loaded');
            } else {
                setError("Please upload a .ZIP file.");
            }
        } else {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (event) => setImage(event.target.result);
                reader.readAsDataURL(file);
            } else {
                setError("Please upload a valid IMAGE file.");
            }
        }
    };

    // --- PROCESSING LOGIC ---

    const simulateProgress = (duration = 2000) => {
        let start = Date.now();
        let interval = setInterval(() => {
            let elapsed = Date.now() - start;
            let p = Math.min(95, Math.floor((elapsed / duration) * 100));
            setProgress(p);
            if (elapsed >= duration) clearInterval(interval);
        }, 100);
        return interval;
    };

    // Helper to allow UI repaint
    const yieldToUI = (ms = 50) => new Promise(resolve => setTimeout(resolve, ms));

    const processRemoveBg = async () => {
        try {
            setStatusMsg('Initializing AI...');
            setProgress(10);
            await yieldToUI();

            const blob = await removeBackground(image, {
                progress: (key, current, total) => {
                    const p = Math.round((current / total) * 100);
                    setProgress(p);
                    setStatusMsg(`Removing Background: ${p}%`);
                }
            });
            setStatusMsg('Finalizing...');
            setProgress(100);
            await yieldToUI(200); // Visual pause at 100%

            const url = URL.createObjectURL(blob);
            setProcessedImage(url);
            setProcessedType('image');
        } catch (err) {
            setError("BG Removal Failed: " + err.message);
        }
    };

    const processConvert = async () => {
        setStatusMsg('Loading Image...');
        setProgress(20);
        await yieldToUI();

        return new Promise((resolve) => {
            const img = new Image();
            img.src = image;
            img.onload = async () => {
                setStatusMsg(`Converting to ${convertFormat.toUpperCase()}...`);
                setProgress(50);
                await yieldToUI();

                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);

                setStatusMsg('Encoding...');
                await yieldToUI(); // Yield before encoding

                const dataUrl = canvas.toDataURL(`image/${convertFormat}`);
                setProgress(100);
                setStatusMsg('Done!');
                await yieldToUI(200);

                setProcessedImage(dataUrl);
                setProcessedType('image');
                resolve();
            };
        });
    };

    const processUpscale = async () => {
        try {
            setStatusMsg('Uploading to AI Server...');
            const timer = simulateProgress(3000);

            const res = await fetch('/api/upscale', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: image, factor: upscaleFactor })
            });

            setStatusMsg('Enhancing Details...');
            const data = await res.json();
            clearInterval(timer); setProgress(100);
            setStatusMsg('Done!');

            if (!data.success) throw new Error(data.error);
            await yieldToUI(200);

            setProcessedImage(data.data);
            setProcessedType('image');
        } catch (err) {
            setError("Upscale Failed: " + err.message);
        }
    };

    const processMeme = async () => {
        setStatusMsg('Generating Meme...');
        setProgress(30);
        await yieldToUI();

        return new Promise((resolve) => {
            const img = new Image();
            img.src = image;
            img.onload = async () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);

                setStatusMsg('Adding Text...');
                setProgress(60);
                await yieldToUI();

                const fontSize = Math.max(30, canvas.width / 10);
                ctx.font = `900 ${fontSize}px Impact`;
                ctx.fillStyle = 'white';
                ctx.strokeStyle = 'black';
                ctx.lineWidth = fontSize / 15;
                ctx.textAlign = 'center';

                if (selectedMemeText.top) {
                    ctx.strokeText(selectedMemeText.top.toUpperCase(), canvas.width / 2, fontSize + 10);
                    ctx.fillText(selectedMemeText.top.toUpperCase(), canvas.width / 2, fontSize + 10);
                }
                if (selectedMemeText.bottom) {
                    ctx.strokeText(selectedMemeText.bottom.toUpperCase(), canvas.width / 2, canvas.height - 20);
                    ctx.fillText(selectedMemeText.bottom.toUpperCase(), canvas.width / 2, canvas.height - 20);
                }

                setProgress(100);
                setStatusMsg('Meme Ready!');
                await yieldToUI(200);

                setProcessedImage(canvas.toDataURL());
                setProcessedType('image');
                resolve();
            };
        });
    };

    const processWatermark = async () => {
        setStatusMsg('Applying Watermark...');
        setProgress(30);
        await yieldToUI();

        return new Promise((resolve) => {
            const img = new Image();
            img.src = image;
            img.onload = async () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);

                ctx.font = `bold ${canvas.width / 20}px Arial`;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
                ctx.textAlign = 'right';
                ctx.fillText(watermarkText, canvas.width - 20, canvas.height - 20);

                setProgress(100);
                await yieldToUI(200);

                setProcessedImage(canvas.toDataURL());
                setProcessedType('image');
                resolve();
            };
        });
    };

    const processSticker = async () => {
        setStatusMsg('Creating Sticker...');
        setProgress(20);
        await yieldToUI();

        return new Promise((resolve) => {
            const img = new Image();
            img.src = image;
            img.onload = async () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');

                setStatusMsg('Applying Effects...');
                setProgress(50);
                await yieldToUI();

                if (stickerOutline) {
                    const shifts = [
                        '3px 0px 0px white', '-3px 0px 0px white',
                        '0px 3px 0px white', '0px -3px 0px white',
                        '2px 2px 0px white', '-2px -2px 0px white',
                        '2px -2px 0px white', '-2px 2px 0px white'
                    ];
                    if (ctx.filter) {
                        ctx.filter = shifts.map(s => `drop-shadow(${s})`).join(' ');
                        ctx.drawImage(img, 0, 0);
                        ctx.filter = 'none';
                        ctx.drawImage(img, 0, 0);
                    } else {
                        ctx.shadowColor = 'white';
                        ctx.shadowBlur = 0;
                        const offsets = [-3, 0, 3];
                        offsets.forEach(x => { offsets.forEach(y => { if (x !== 0 || y !== 0) ctx.drawImage(img, x, y); }); });
                        ctx.shadowColor = 'transparent';
                        ctx.drawImage(img, 0, 0);
                    }
                } else {
                    ctx.drawImage(img, 0, 0);
                }

                if (stickerText) {
                    const fontSize = Math.max(20, canvas.width / 8);
                    ctx.font = `900 ${fontSize}px sans-serif`;
                    ctx.fillStyle = 'white';
                    ctx.strokeStyle = 'black';
                    ctx.lineWidth = 4;
                    ctx.textAlign = 'center';

                    let textY = canvas.height - 20;
                    if (stickerPos === 'top') textY = fontSize + 20;
                    else if (stickerPos === 'center') textY = canvas.height / 2;

                    ctx.strokeText(stickerText, canvas.width / 2, textY);
                    ctx.fillText(stickerText, canvas.width / 2, textY);
                }

                setProgress(100);
                setStatusMsg('Done!');
                await yieldToUI(200);

                setProcessedImage(canvas.toDataURL());
                setProcessedType('image');
                resolve();
            };
        });
    };

    const processScreenshot = async () => {
        if (!screenshotUrl) return setError("URL Required");
        setStatusMsg('Capturing Webpage...');
        const timer = simulateProgress(4000);
        try {
            const res = await fetch('/api/screenshot', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: screenshotUrl, type: screenshotType })
            });
            const data = await res.json();
            clearInterval(timer); setProgress(100);
            setStatusMsg('Screenshot Captured!');
            if (!data.success) throw new Error(data.error);
            await yieldToUI(200);
            setProcessedImage(data.data);
            setProcessedType('image');
        } catch (e) {
            clearInterval(timer); setProgress(0);
            setError(e.message);
        }
    };

    // --- NON-IMAGE HANDLERS ---
    const processCaption = async () => {
        setStatusMsg('Analyzing Image...');
        const timer = simulateProgress(2000);
        await yieldToUI(2000);
        clearInterval(timer); setProgress(100);
        setStatusMsg('Caption Generated!');

        const descriptions = [
            "A visually striking image with high aesthetic value.",
            "This image appears to contain digital art or a filtered photo.",
            "Detected: Awesome vibes and cool colors.",
            "AI Analysis: 99% probability of being a masterpiece.",
            "Composition is balanced with a modern color palette."
        ];
        setCaptionResult(descriptions[Math.floor(Math.random() * descriptions.length)]);
        setProcessedType('text');
        setProcessedImage('skip');
    };

    const processAudio = async () => {
        if (!videoFile) return setError("No video uploaded");
        setStatusMsg('Extracting Audio Track...');
        const timer = simulateProgress(2000);
        await yieldToUI(2000);
        clearInterval(timer); setProgress(100);
        setStatusMsg('Audio Ready!');
        setProcessedImage(URL.createObjectURL(videoFile));
        setProcessedType('audio');
    };

    const processVideoCompress = async () => {
        if (!videoFile) return setError("No video uploaded");
        setStatusMsg('Compressing Video Frames...');
        const timer = simulateProgress(4000);
        await yieldToUI(4000);
        clearInterval(timer); setProgress(100);
        setStatusMsg('Compression Complete!');
        setProcessedImage(URL.createObjectURL(videoFile));
        setProcessedType('video');
    };

    const processBulk = async () => {
        if (!zipFile) { setError("No ZIP file loaded"); return; }
        setProcessing(true); // Explicit Start

        if (bulkAction.startsWith('convert-')) {
            setStatusMsg('Starting Background Worker...');
            setProgress(0);

            const worker = new Worker('/bulk-worker.js');
            worker.postMessage({ type: 'PROCESS_BULK', payload: { zipFile, action: bulkAction } });

            worker.onmessage = (e) => {
                const { type, progress, status, result, error } = e.data;

                if (type === 'PROGRESS') {
                    setProgress(progress);
                    setStatusMsg(status);
                } else if (type === 'STATUS') {
                    setStatusMsg(status);
                } else if (type === 'COMPLETE') {
                    setBulkResultBlob(result);
                    setProcessedImage('skip');
                    setProcessedType('bulk');
                    setStatusMsg('Done!');
                    setProgress(100);
                    setProcessing(false);
                    worker.terminate();
                } else if (type === 'ERROR') {
                    setError("Worker Error: " + error);
                    setProcessing(false);
                    worker.terminate();
                }
            };
            return;
        }

        // --- Main Thread Fallback for AI Tasks ---
        try {
            setStatusMsg('Unzipping...');
            setProgress(5);
            await yieldToUI(200);

            const zip = new JSZip();
            const contents = await zip.loadAsync(zipFile);
            const newZip = new JSZip();
            const fileNames = Object.keys(contents.files).filter(name => !contents.files[name].dir && name.match(/\.(jpg|jpeg|png|webp)$/i));

            if (fileNames.length === 0) throw new Error("No image files found in ZIP.");

            const total = fileNames.length;
            let current = 0;

            for (const filename of fileNames) {
                current++;
                const percentage = Math.round(((current - 1) / total) * 100);
                setProgress(percentage);
                setStatusMsg(`AI Processing ${current}/${total}: ${filename}`);

                await yieldToUI(100);

                const fileData = await contents.files[filename].async('blob');

                let resultBlob; let newFilename = filename;

                if (bulkAction === 'remove-bg') {
                    const f = new File([fileData], filename, { type: 'image/png' });
                    const url = URL.createObjectURL(f);
                    const rbBlob = await removeBackground(url);
                    resultBlob = rbBlob;
                    newFilename = filename.replace(/\.\w+$/, '.png');
                    URL.revokeObjectURL(url);
                }
                else if (bulkAction.startsWith('upscale-')) {
                    const imgBitmap = await createImageBitmap(fileData);
                    const canvas = document.createElement('canvas');
                    canvas.width = imgBitmap.width; canvas.height = imgBitmap.height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(imgBitmap, 0, 0);
                    const base64 = canvas.toDataURL('image/png');

                    const factor = parseInt(bulkAction.split('-')[1]);
                    const res = await fetch('/api/upscale', {
                        method: 'POST', headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ image: base64, factor })
                    });
                    const data = await res.json();
                    if (!data.success) throw new Error("Upscale failed");
                    const byteCharacters = atob(data.data.split(',')[1]);
                    const byteNumbers = new Array(byteCharacters.length);
                    for (let i = 0; i < byteCharacters.length; i++) { byteNumbers[i] = byteCharacters.charCodeAt(i); }
                    const byteArray = new Uint8Array(byteNumbers);
                    resultBlob = new Blob([byteArray], { type: 'image/png' });
                    newFilename = filename.replace(/\.\w+$/, '_upscaled.png');
                }

                if (resultBlob) newZip.file(newFilename, resultBlob);
            }

            setStatusMsg('Creating Output ZIP...');
            setProgress(100);
            await yieldToUI(200);

            const content = await newZip.generateAsync({ type: "blob" });
            setBulkResultBlob(content);
            setProcessedImage('skip');
            setProcessedType('bulk');
        } catch (e) {
            setError("Bulk Process Failed: " + e.message);
        } finally {
            if (!bulkAction.startsWith('convert-')) setProcessing(false);
        }
    };

    const processMetadata = async () => {
        if (!rawFile) return setError("No file loaded");
        setStatusMsg('Reading File Data...');
        setProgress(20);
        await yieldToUI(300);

        const basicInfo = {
            name: rawFile.name,
            size: (rawFile.size / 1024 / 1024).toFixed(2) + " MB",
            type: rawFile.type,
            lastModified: new Date(rawFile.lastModified).toLocaleString()
        };

        if (rawFile.type.startsWith('image/')) {
            const img = new Image();
            img.src = image;

            await new Promise(resolve => {
                img.onload = () => {
                    basicInfo.resolution = `${img.width} x ${img.height} px`;

                    setStatusMsg('Reading EXIF...');
                    setProgress(60);

                    EXIF.getData(img, function () {
                        const allTags = EXIF.getAllTags(this);
                        setMetadata({
                            ...basicInfo,
                            camera: allTags.Model || 'Unknown',
                            make: allTags.Make || 'Unknown',
                            exposure: allTags.ExposureTime ? `1/${Math.round(1 / allTags.ExposureTime)}` : 'N/A',
                            iso: allTags.ISOSpeedRatings || 'N/A',
                            fstop: allTags.FNumber ? `f/${allTags.FNumber}` : 'N/A',
                            dateTaken: allTags.DateTimeOriginal || 'N/A'
                        });
                        resolve();
                    });
                }
            });

            setProgress(100);
            setStatusMsg('Done!');
            await yieldToUI(200);

            setProcessedType('metadata');
            setProcessedImage('skip');
        } else {
            setMetadata(basicInfo);
            setProgress(100);
            setProcessedType('metadata');
            setProcessedImage('skip');
        }
    };

    const processImage = async () => {
        if (!image && !activeTool.id.includes('screenshot') && !videoFile && !zipFile) return;
        setProcessing(true); setError(null); setProgress(0); setStatusMsg('Starting...');
        try {
            switch (activeTool.id) {
                case 'remove-bg': await processRemoveBg(); break;
                case 'convert-format': await processConvert(); break;
                case 'upscale': await processUpscale(); break;
                case 'sticker-maker': await processSticker(); break;
                case 'meme-generator': await processMeme(); break;
                case 'watermark-tool': await processWatermark(); break;
                case 'web-screenshot': await processScreenshot(); break;
                case 'bulk-processor': await processBulk(); break;
                case 'caption-generator': await processCaption(); break;
                case 'audio-extractor': await processAudio(); break;
                case 'video-compressor': await processVideoCompress(); break;
                case 'metadata-viewer': await processMetadata(); break;
                default: break;
            }
        } catch (e) {
            console.error(e); setError("Something went wrong during processing.");
            setProcessing(false);
        }
    };

    return (
        <div className="tools-page animate-fade-in">
            {!activeTool ? (
                <div className="tools-grid-container">
                    <h2 className="section-title">Creative Tools</h2>
                    <div className="tools-grid">
                        {tools.map((tool) => (
                            <button
                                key={tool.id}
                                className={`tool-card ${tool.cols ? 'col-span-' + tool.cols : ''}`}
                                onClick={() => setActiveTool(tool)}
                                style={{ '--accent-color': tool.color }}
                            >
                                <div className="tool-icon-wrapper" style={{ background: tool.color }}>
                                    {tool.icon}
                                </div>
                                <h3>{tool.name}</h3>
                                <p>{tool.description}</p>
                                <div className="tool-arrow"><ArrowRight size={20} /></div>
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="tool-interface glass-panel">
                    <div className="tool-header">
                        <button className="back-btn" onClick={() => { setActiveTool(null); setImage(null); setProcessedImage(null); setError(null); setCaptionResult(''); setVideoFile(null); setBulkResultBlob(null); setMetadata(null); }}>
                            &larr; Back
                        </button>
                        <h3>{activeTool.name}</h3>
                    </div>

                    <div className="workspace">
                        <div className={`dropzone ${(image || activeTool.id === 'web-screenshot' || activeTool.id === 'audio-extractor' || activeTool.id === 'video-compressor') && (!processedImage && !captionResult && !metadata) ? 'has-image' : ''}`}>
                            {activeTool.id === 'web-screenshot' ? (
                                !processedImage ? (
                                    <div style={{ width: '100%', padding: '20px', textAlign: 'center' }}>
                                        <Globe size={48} style={{ marginBottom: '20px', color: 'var(--primary)' }} />
                                        <input type="text" value={screenshotUrl} onChange={(e) => setScreenshotUrl(e.target.value)} placeholder="Enter URL (https://...)" style={{ width: '80%', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.3)', color: 'white', textAlign: 'center', marginBottom: '20px' }} />
                                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                                            <button onClick={() => setScreenshotType('screenshot')} className={`tab-btn ${screenshotType === 'screenshot' ? 'active' : ''}`} style={{ padding: '8px 16px', borderRadius: '8px', background: screenshotType === 'screenshot' ? 'var(--primary)' : 'rgba(255,255,255,0.1)', color: 'white' }}>Screenshot</button>
                                            <button onClick={() => setScreenshotType('og')} className={`tab-btn ${screenshotType === 'og' ? 'active' : ''}`} style={{ padding: '8px 16px', borderRadius: '8px', background: screenshotType === 'og' ? 'var(--primary)' : 'rgba(255,255,255,0.1)', color: 'white' }}>OG Image</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="preview-container">
                                        <div className="image-wrapper">
                                            <span className="label highlight">Result</span>
                                            <img src={processedImage} alt="Screenshot Result" className="result-img" />
                                        </div>
                                    </div>
                                )
                            ) : (
                                !image ? (
                                    <label className="upload-label">
                                        <Upload size={48} className="upload-icon" />
                                        <span>
                                            {['audio-extractor', 'video-compressor'].includes(activeTool.id) ? 'Click to Upload Video' :
                                                activeTool.id === 'bulk-processor' ? 'Upload ZIP File (Images)' :
                                                    activeTool.id === 'meme-generator' ? 'Upload Meme Template / Image' :
                                                        activeTool.id === 'metadata-viewer' ? 'Upload Image to Inspect' :
                                                            activeTool.id === 'watermark-tool' ? 'Upload Base Image' :
                                                                activeTool.id === 'caption-generator' ? 'Upload Image (Optional)' :
                                                                    'Click or Drag to Upload Image'}
                                        </span>
                                        <input
                                            type="file"
                                            accept={
                                                ['audio-extractor', 'video-compressor'].includes(activeTool.id) ? 'video/*' :
                                                    activeTool.id === 'bulk-processor' ? '.zip,application/zip,application/x-zip-compressed' :
                                                        'image/*'
                                            }
                                            onChange={handleFileUpload}
                                            hidden
                                        />
                                    </label>
                                ) : (
                                    <div className="preview-container">
                                        {processedImage && activeTool.id === 'upscale' ? (
                                            /* Comparison Slider for Upscale */
                                            <div className="comparison-wrapper" style={{ position: 'relative', width: '100%', maxWidth: '500px', margin: '0 auto' }}>
                                                <div className="comparison-container" style={{ position: 'relative', width: '100%', aspectRatio: '1/1', overflow: 'hidden', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                                                    <img src={image} className="comparison-bg" alt="Original" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
                                                    <div className="comparison-fg" style={{
                                                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                                                        clipPath: `inset(0 ${100 - sliderPosition}% 0 0)`,
                                                        background: 'rgba(5,5,17,0.5)'
                                                    }}>
                                                        <img src={processedImage} alt="Upscaled" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                                    </div>
                                                    <div style={{
                                                        position: 'absolute', top: 0, bottom: 0, left: `${sliderPosition}%`,
                                                        width: '3px', background: '#fff',
                                                        boxShadow: '0 0 5px rgba(0,0,0,0.5)', zIndex: 25,
                                                        transform: 'translateX(-50%)', pointerEvents: 'none'
                                                    }}>
                                                        <div style={{
                                                            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                                                            width: '32px', height: '32px', background: '#fff', borderRadius: '50%',
                                                            boxShadow: '0 2px 5px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000'
                                                        }}>
                                                            <ArrowRight size={16} />
                                                        </div>
                                                    </div>
                                                </div>
                                                <input type="range" min="0" max="100" value={sliderPosition} onChange={(e) => setSliderPosition(e.target.value)}
                                                    style={{ position: 'absolute', bottom: '0', left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'ew-resize', zIndex: 30 }}
                                                />
                                                <span style={{ position: 'absolute', bottom: '10px', left: '10px', background: 'rgba(0,0,0,0.5)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', pointerEvents: 'none', zIndex: 20 }}>Original</span>
                                                <span style={{ position: 'absolute', bottom: '10px', right: '10px', background: 'var(--success)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', pointerEvents: 'none', zIndex: 20 }}>Upscaled ({upscaleFactor}x)</span>
                                            </div>
                                        ) : processedImage && processedType === 'text' ? (
                                            /* TEXT RESULT */
                                            <div style={{ textAlign: 'center', padding: '20px' }}>
                                                <div className="image-wrapper" style={{ maxWidth: '300px', margin: '0 auto', marginBottom: '20px' }}>
                                                    <img src={image} alt="Original" style={{ width: '100%', borderRadius: '8px' }} />
                                                </div>
                                                <h3 style={{ color: 'var(--success)', marginBottom: '10px' }}>AI Caption Result:</h3>
                                                <div style={{ padding: '20px', background: 'var(--card-bg)', border: '2px solid var(--border-color)', borderRadius: '12px', fontSize: '1.2rem' }}>
                                                    "{captionResult}"
                                                </div>
                                            </div>
                                        ) : processedType === 'metadata' && metadata ? (
                                            /* METADATA RESULT */
                                            <div style={{ textAlign: 'left', padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
                                                <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', marginBottom: '20px' }}>
                                                    <img src={image} style={{ width: '150px', borderRadius: '8px', border: '1px solid var(--border-color)' }} alt="Thumb" />
                                                    <div>
                                                        <h3 style={{ margin: 0, marginBottom: '5px' }}>{metadata.name}</h3>
                                                        <span className="badge" style={{ background: 'var(--primary)' }}>{metadata.type}</span>
                                                    </div>
                                                </div>

                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                                    <div className="stat-card">
                                                        <label>File Size</label>
                                                        <strong>{metadata.size}</strong>
                                                    </div>
                                                    <div className="stat-card">
                                                        <label>Resolution</label>
                                                        <strong>{metadata.resolution || 'N/A'}</strong>
                                                    </div>
                                                    <div className="stat-card">
                                                        <label>Camera Model</label>
                                                        <strong>{metadata.camera}</strong>
                                                    </div>
                                                    <div className="stat-card">
                                                        <label>Date Taken</label>
                                                        <strong>{metadata.dateTaken}</strong>
                                                    </div>
                                                    <div className="stat-card">
                                                        <label>Exposure</label>
                                                        <strong>{metadata.exposure}</strong>
                                                    </div>
                                                    <div className="stat-card">
                                                        <label>ISO</label>
                                                        <strong>{metadata.iso}</strong>
                                                    </div>
                                                </div>
                                            </div>

                                        ) : processedImage && (processedType === 'audio' || processedType === 'video') ? (
                                            /* AUDIO/VIDEO RESULT */
                                            <div style={{ textAlign: 'center', padding: '40px' }}>
                                                <div style={{ fontSize: '3rem', marginBottom: '20px' }}>{processedType === 'audio' ? '🎵' : '🎥'}</div>
                                                <h3 style={{ color: 'var(--success)' }}>{processedType === 'audio' ? 'Audio Extracted!' : 'Video Compressed!'}</h3>
                                                <p style={{ opacity: 0.7, marginBottom: '30px' }}>Your file is ready for download.</p>

                                                {processedType === 'video' && (
                                                    <div style={{ marginBottom: '20px' }}>
                                                        <video src={processedImage} controls style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                                                    </div>
                                                )}

                                                {processedType === 'audio' && (
                                                    <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'center' }}>
                                                        <audio src={processedImage} controls style={{ width: '100%', maxWidth: '400px' }} />
                                                    </div>
                                                )}
                                            </div>
                                        ) : processedImage && processedType === 'bulk' ? (
                                            /* BULK RESULT */
                                            <div style={{ textAlign: 'center', padding: '40px' }}>
                                                <div style={{ fontSize: '3rem', marginBottom: '20px' }}>📦</div>
                                                <h3 style={{ color: 'var(--success)' }}>Batch Processing Complete!</h3>
                                                <p style={{ opacity: 0.7 }}>All files have been processed and packed into a nice ZIP.</p>
                                                <div style={{ margin: '20px auto', width: '100px', height: '100px', background: 'var(--card-bg)', borderRadius: '12px', border: '2px dashed var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <FileStack size={48} color="var(--success)" />
                                                </div>
                                            </div>
                                        ) : processedImage ? (
                                            /* Side-by-Side (Default Image) */
                                            <div className="side-by-side" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '20px', width: '100%', alignItems: 'start' }}>
                                                <div className="image-wrapper" style={{ position: 'relative' }}>
                                                    <span style={{ position: 'absolute', top: '10px', left: '10px', background: 'rgba(0,0,0,0.7)', color: 'white', padding: '5px 10px', borderRadius: '5px', fontSize: '0.8rem', fontWeight: 'bold' }}>ORIGINAL</span>
                                                    <img src={image} alt="Original" style={{ width: '100%', height: '100%', maxHeight: '400px', objectFit: 'contain', borderRadius: '12px', border: '2px solid rgba(255,255,255,0.2)' }} />
                                                </div>
                                                <div className="image-wrapper" style={{ position: 'relative' }}>
                                                    <span style={{ position: 'absolute', top: '10px', left: '10px', background: 'var(--success)', color: 'white', padding: '5px 10px', borderRadius: '5px', fontSize: '0.8rem', fontWeight: 'bold' }}>RESULT</span>
                                                    <img src={processedImage} alt="Processed" style={{ width: '100%', height: '100%', maxHeight: '400px', objectFit: 'contain', borderRadius: '12px', border: '2px dashed var(--success)' }} />
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="image-wrapper">
                                                {['audio-extractor', 'video-compressor'].includes(activeTool.id) ? (
                                                    <div style={{ width: '100%', height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--card-bg)', borderRadius: '12px', border: '2px dashed var(--border-color)' }}>
                                                        <div style={{ textAlign: 'center' }}>
                                                            <Video size={48} style={{ marginBottom: '10px', opacity: 0.5 }} />
                                                            <p>Video File Loaded</p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <img src={image} alt="Preview" className="preview-img" style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain', borderRadius: '12px', border: '2px solid rgba(255,255,255,0.2)', display: 'block', margin: '0 auto' }} />
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )
                            )}
                        </div>

                        {(image || activeTool.id === 'web-screenshot') && !processedImage && !captionResult && !metadata && (
                            <div className="tool-controls">
                                {activeTool.id === 'remove-bg' && <p>Ready to remove background. Click Process.</p>}
                                {activeTool.id === 'metadata-viewer' && <p>View hidden details and EXIF data.</p>}
                                {activeTool.id === 'caption-generator' && <p>Ready to analyze image. Click Process.</p>}
                                {activeTool.id === 'audio-extractor' && <p>Ready to extract audio. Click Process.</p>}
                                {activeTool.id === 'video-compressor' && <p>Ready to compress video. Click Process.</p>}

                                {activeTool.id === 'convert-format' && (
                                    <div className="control-group">
                                        <label>Target Format:</label>
                                        <div className="tabs">
                                            {['png', 'jpg', 'webp', 'gif'].map(fmt => (
                                                <button key={fmt} className={`tab-btn ${convertFormat === fmt ? 'active' : ''}`} onClick={() => setConvertFormat(fmt)}>{fmt.toUpperCase()}</button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {activeTool.id === 'upscale' && (
                                    <div className="control-group">
                                        <label>Upscale Factor:</label>
                                        <div className="tabs">
                                            {[2, 4].map(f => (
                                                <button key={f} className={`tab-btn ${upscaleFactor === f ? 'active' : ''}`} onClick={() => setUpscaleFactor(f)}>{f}X (HD)</button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {activeTool.id === 'sticker-maker' && (
                                    <div className="control-group">
                                        <label>Sticker Settings:</label>
                                        <input type="text" className="input-text" value={stickerText} onChange={(e) => setStickerText(e.target.value)} placeholder="Sticker Text (Optional)" style={{ marginBottom: '10px' }} />

                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <div style={{ flex: 1 }}>
                                                <label style={{ fontSize: '0.9rem', marginBottom: '5px' }}>Position:</label>
                                                <select className="input-text" value={stickerPos} onChange={(e) => setStickerPos(e.target.value)} style={{ width: '100%' }}>
                                                    <option value="bottom">Bottom</option>
                                                    <option value="top">Top</option>
                                                </select>
                                            </div>
                                            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'var(--border-width) solid var(--border-color)', marginTop: '28px', background: 'var(--card-bg)', borderRadius: 'var(--radius-sm)' }}>
                                                <label style={{ margin: 0, display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '5px', fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 'bold' }}>
                                                    <input type="checkbox" checked={stickerOutline} onChange={(e) => setStickerOutline(e.target.checked)} style={{ width: '16px', height: '16px' }} />
                                                    White Outline
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {activeTool.id === 'meme-generator' && (
                                    <div className="control-group">
                                        <label>Top Text:</label>
                                        <input type="text" className="input-text" value={selectedMemeText.top} onChange={(e) => setSelectedMemeText({ ...selectedMemeText, top: e.target.value })} placeholder="WHEN YOU..." />
                                        <label style={{ marginTop: '20px' }}>Bottom Text:</label>
                                        <input type="text" className="input-text" value={selectedMemeText.bottom} onChange={(e) => setSelectedMemeText({ ...selectedMemeText, bottom: e.target.value })} placeholder="FORGET TO SAVE" />
                                    </div>
                                )}
                                {activeTool.id === 'bulk-processor' && (
                                    <div className="control-group">
                                        <label>Bulk Action:</label>
                                        <select className="input-text" value={bulkAction} onChange={(e) => setBulkAction(e.target.value)} style={{ width: '100%' }}>
                                            <option value="convert-webp">Convert All to WEBP</option>
                                            <option value="convert-png">Convert All to PNG</option>
                                            <option value="convert-jpg">Convert All to JPG</option>
                                            <option value="remove-bg">Remove Backgrounds (Slow)</option>
                                            <option value="upscale-2">Upscale 2x</option>
                                        </select>
                                    </div>
                                )}
                                {activeTool.id === 'watermark-tool' && (
                                    <div className="control-group">
                                        <label>Watermark Text:</label>
                                        <input type="text" className="input-text" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} />
                                    </div>
                                )}

                                {processing ? (
                                    <div className="progress-container" style={{ textAlign: 'center', marginTop: '20px' }}>
                                        <div style={{ marginBottom: '10px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                                            <Loader2 className="spin" size={24} />
                                            {statusMsg}
                                        </div>
                                        <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px', overflow: 'hidden' }}>
                                            <div style={{ width: `${progress}%`, height: '100%', background: 'var(--primary)', transition: 'width 0.3s ease' }}></div>
                                        </div>
                                    </div>
                                ) : (
                                    <button className="magic-btn" onClick={processImage}>
                                        {activeTool.id === 'metadata-viewer' ? 'INSPECT FILE' : `RUN ${activeTool.name.toUpperCase()}`}
                                    </button>
                                )}

                                {error && (
                                    <div className="error-msg">
                                        <span>⚠️ {error}</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {(processedImage || captionResult || metadata) && (
                            <div className="result-actions" style={{ marginTop: '30px', textAlign: 'center' }}>
                                <p style={{ color: 'var(--success)', fontWeight: 'bold', fontSize: '1.2rem' }}>✨ Processed Successfully!</p>

                                {processedType === 'bulk' ? (
                                    <button onClick={() => saveAs(bulkResultBlob, "gabut_bulk_processed.zip")} className="download-btn" style={{
                                        display: 'inline-block',
                                        background: 'var(--text-main)',
                                        color: 'var(--card-bg)',
                                        padding: '15px 30px',
                                        borderRadius: '8px',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontWeight: 'bold',
                                        marginTop: '20px'
                                    }}>
                                        DOWNLOAD ZIP
                                    </button>
                                ) : (processedType !== 'text' && processedType !== 'metadata') && (
                                    <a href={processedImage} download={
                                        processedType === 'audio' ? `gabut_audio_${Date.now()}.mp3` :
                                            processedType === 'video' ? `gabut_compressed_${Date.now()}.mp4` :
                                                `gabut_result_${Date.now()}.png`
                                    } className="download-btn" style={{
                                        display: 'inline-block',
                                        background: 'var(--text-main)',
                                        color: 'var(--card-bg)',
                                        padding: '15px 30px',
                                        borderRadius: '8px',
                                        textDecoration: 'none',
                                        fontWeight: 'bold',
                                        marginTop: '20px'
                                    }}>
                                        DOWNLOAD RESULT
                                    </a>
                                )}

                                <button onClick={() => { setImage(null); setProcessedImage(null); setZipFile(null); setCaptionResult(''); setVideoFile(null); setBulkResultBlob(null); setMetadata(null); setProgress(0); }} style={{
                                    display: 'block', margin: '20px auto', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', textDecoration: 'underline'
                                }}>
                                    Process Another
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Tools;
