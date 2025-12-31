import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Download, Layers, MonitorPlay, Image as ImageIcon, Scissors, Sticker, Zap, Globe, FileStack, Sparkles, Wand2, ArrowRight } from 'lucide-react';
import './Home.css';

const BentoCard = ({ icon, title, description, to, color, cols = 1 }) => (
    <Link to={to} className={`bento-card col-span-${cols}`} style={{ '--card-color': color }}>
        <div className="bento-icon" style={{ color: color }}>{icon}</div>
        <div>
            <h3>{title}</h3>
            <p>{description}</p>
        </div>
        <div className="card-arrow" style={{ position: 'absolute', bottom: 20, right: 20, opacity: 0.3 }}>
            <ArrowRight size={20} />
        </div>
    </Link>
);

const Home = () => {
    // Mouse Glow Effect script
    useEffect(() => {
        const handleMouseMove = (e) => {
            document.querySelectorAll('.bento-card').forEach(card => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
            });
        };
        document.addEventListener('mousemove', handleMouseMove);
        return () => document.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <div className="home-container animate-fade-in">
            {/* Hero Section */}
            <div className="hero-wrapper">
                <div className="aurora-bg"></div>

                <div className="pill-badge">
                    <Sparkles size={14} />
                    <span>New v1.0</span>
                    &nbsp;— Bulk Processor & Web Tools
                </div>

                <h1 className="hero-title">
                    The Ultimate <br />
                    <span className="title-highlight">Creative Toolkit</span>
                </h1>

                <p className="hero-text">
                    Everything you need to create content. Download videos, upscale images, generate memes, and manage files in bulk—all in one place.
                </p>

                <div className="hero-btns">
                    <Link to="/download" className="btn-primary">
                        <Download size={20} /> Access Downloader
                    </Link>
                    <Link to="/tools" className="btn-secondary">
                        <Layers size={20} /> Explore All Tools
                    </Link>
                </div>
            </div>

            {/* Stats */}
            <div className="stats-container">
                <div className="stat-box">
                    <span className="stat-num">10+</span>
                    <span className="stat-label">Powerful Tools</span>
                </div>
                <div className="stat-box">
                    <span className="stat-num">0%</span>
                    <span className="stat-label">Fees (Free Forever)</span>
                </div>
                <div className="stat-box">
                    <span className="stat-num">∞</span>
                    <span className="stat-label">Unlimited Usage</span>
                </div>
            </div>

            {/* Feature Grid (Bento Style) */}
            <div className="bento-grid">
                <div className="bento-title">Featured Tools</div>

                {/* Large Card */}
                <BentoCard
                    to="/download"
                    icon={<MonitorPlay size={32} />}
                    color="#f43f5e"
                    title="Universal Downloader"
                    description="Download high-quality videos from YouTube, TikTok (No WM), IG, and Twitter instantly."
                    cols={2}
                />

                <BentoCard
                    to="/tools"
                    icon={<FileStack size={32} />}
                    color="#8b5cf6"
                    title="Bulk Master"
                    description="Process 50+ files at once via ZIP."
                />

                <BentoCard
                    to="/tools"
                    icon={<ImageIcon size={32} />}
                    color="#3b82f6"
                    title="AI Upscaler"
                    description="Enhance low-res images to 4K crispness."
                />

                <BentoCard
                    to="/tools"
                    icon={<Globe size={32} />}
                    color="#0ea5e9"
                    title="Web Screenshot"
                    description="Full page & OG Image capture."
                />

                <BentoCard
                    to="/tools"
                    icon={<Scissors size={32} />}
                    color="#10b981"
                    title="Background Remover"
                    description="AI-powered cutout for pros."
                />

                {/* Wide Card */}
                <BentoCard
                    to="/tools"
                    icon={<Wand2 size={32} />}
                    color="#fbbf24"
                    title="Creative Studio"
                    description="Meme Generator, Watermark Tool, Sticker Maker, and Auto Captions for creators."
                    cols={3}
                />
            </div>

            {/* Simple Footer */}
            <footer style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', paddingBottom: '40px' }}>
                <p>&copy; 2024 Gabut Tools. Built for speed & creativity.</p>
                <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', marginTop: '10px' }}>
                    <a href="http://localhost:3000/api/docs" target="_blank" style={{ color: 'var(--primary)', textDecoration: 'none' }}>API</a>
                    <Link to="/download" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Downloader</Link>
                    <Link to="/tools" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Tools</Link>
                </div>
            </footer>
        </div>
    );
};

export default Home;
