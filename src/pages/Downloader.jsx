import React, { useState } from 'react';
import { Youtube, Instagram, Music, Download, Loader2, AlertCircle, PlayCircle, FileAudio, RotateCcw, Facebook, Twitter, Globe } from 'lucide-react';
import './Downloader.css';

const Downloader = () => {
    const [activeTab, setActiveTab] = useState('all');
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState('input'); // input | preview | success
    const [info, setInfo] = useState(null); // Metadata
    const [downloadResult, setDownloadResult] = useState(null);
    const [error, setError] = useState(null);

    // Step 1: Get Info
    const handleCheck = async (e) => {
        e.preventDefault();
        if (!url) return;

        setLoading(true);
        setError(null);
        setInfo(null);
        setDownloadResult(null);

        try {
            const res = await fetch(`/api/info?url=${encodeURIComponent(url)}`);
            const data = await res.json();

            if (!data.success) throw new Error(data.error || 'Failed to get info');

            setInfo(data.data);
            setStep('preview');
        } catch (err) {
            setError(err.message || 'Could not fetch media info. Try directly downloading?');
        } finally {
            setLoading(false);
        }
    };

    // Step 2: Download
    const handleDownload = async (type) => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch('/api/download', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: url, type: type })
            });

            const resData = await response.json();

            if (!resData.success) {
                throw new Error(resData.error || 'Failed to download');
            }

            setDownloadResult(resData.data);
        } catch (err) {
            console.error(err);
            setError(err.message || 'Download failed.');
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setStep('input');
        setInfo(null);
        setDownloadResult(null);
        setUrl('');
        setError(null);
    };

    const tabs = [
        { id: 'all', label: 'Universal', icon: <Globe size={18} /> },
        { id: 'youtube', label: 'YouTube', icon: <Youtube size={18} /> },
        { id: 'tiktok', label: 'TikTok', icon: <Music size={18} /> },
        { id: 'instagram', label: 'Instagram', icon: <Instagram size={18} /> },
        { id: 'facebook', label: 'Facebook', icon: <Facebook size={18} /> },
        { id: 'twitter', label: 'Twitter/X', icon: <Twitter size={18} /> },
    ];

    return (
        <div className="downloader-page animate-fade-in">
            <div className="downloader-container glass-panel">
                <h2 className="section-title">Media Downloader</h2>

                {step === 'input' && (
                    <>
                        {/* Tab Navigation (Neo-Brutalism Style) */}
                        <div className="tabs">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                                    onClick={() => setActiveTab(tab.id)}
                                >
                                    {tab.icon} <span>{tab.label}</span>
                                </button>
                            ))}
                        </div>

                        <form onSubmit={handleCheck} className="search-box">
                            <input
                                type="text"
                                placeholder={`Paste ${activeTab === 'all' ? 'video' : activeTab} link here...`}
                                className="url-input"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                            />
                            <button type="submit" className="btn-primary search-btn" disabled={loading || !url}>
                                {loading ? <Loader2 className="spin" /> : 'FETCH'}
                            </button>
                        </form>
                    </>
                )}

                {loading && (
                    <div className="loading-state">
                        <Loader2 size={48} className="spin text-primary" style={{ marginBottom: '15px' }} />
                        <p style={{ fontWeight: 700, fontSize: '1.2rem' }}>
                            {step === 'input' ? 'ANALYZING LINK...' : 'PROCESSING DOWNLOAD...'}
                        </p>
                    </div>
                )}

                {error && (
                    <div className="error-state animate-fade-in">
                        <AlertCircle size={24} />
                        <div>
                            <strong>ERROR:</strong> {error}
                        </div>
                        {step === 'input' && (
                            <button className='btn-secondary' onClick={() => handleDownload('video')} style={{ marginTop: '10px' }}>
                                FORCE DOWNLOAD ANYWAY
                            </button>
                        )}
                    </div>
                )}

                {step === 'preview' && info && (
                    <div className="preview-card animate-fade-in">
                        <div className="preview-layout">
                            {info.thumbnail && (
                                <div className="thumb-container">
                                    <img
                                        src={`/api/proxy-image?url=${encodeURIComponent(info.thumbnail)}`}
                                        alt="Preview"
                                        onError={(e) => { e.target.src = info.thumbnail }}
                                    />
                                    <div className="platform-tag">{info.platform}</div>
                                </div>
                            )}

                            <div className="info-content">
                                <div className="info-header">
                                    <h3>{info.title || "Unknown Title"}</h3>
                                    <button onClick={reset} className="reset-btn" title="Clear">
                                        <RotateCcw size={20} />
                                    </button>
                                </div>
                                <p className="author-name">{info.siteName || info.author || "Unknown Source"}</p>

                                <div className="action-buttons">
                                    <button
                                        className="btn-primary"
                                        onClick={() => handleDownload('video')}
                                        disabled={loading}
                                    >
                                        <PlayCircle size={20} /> DOWNLOAD VIDEO
                                    </button>
                                    <button
                                        className="btn-secondary"
                                        onClick={() => handleDownload('audio')}
                                        disabled={loading}
                                    >
                                        <FileAudio size={20} /> AUDIO MP3
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {downloadResult && (
                    <div className="result-card animate-fade-in">
                        <div className="result-header">
                            <h3>Ready to Save! 🎉</h3>
                        </div>
                        <a
                            href={downloadResult.url}
                            className="btn-primary download-link"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Download size={24} /> SAVE FILE NOW
                        </a>
                        <p className="helper-text">If download doesn't start, right click and 'Save Link As'</p>
                        <button onClick={reset} className="btn-secondary" style={{ marginTop: '20px', width: 'auto' }}>
                            Download Another
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Downloader;
