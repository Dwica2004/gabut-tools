import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Zap, Download, Layers, Menu, X, Moon, Sun, Monitor } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    // Theme State: Check localStorage or default to 'default'
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'default');
    const location = useLocation();

    useEffect(() => {
        const handleScroll = () => { setScrolled(window.scrollY > 20); };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Apply Theme to Document
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        // Cycle: Default -> Dark -> Soft -> Default
        const themes = ['default', 'dark', 'soft'];
        const nextIndex = (themes.indexOf(theme) + 1) % themes.length;
        setTheme(themes[nextIndex]);
    };

    const navLinks = [
        { name: 'Home', path: '/', icon: <Zap size={18} /> },
        { name: 'Downloader', path: '/download', icon: <Download size={18} /> },
        { name: 'Tools', path: '/tools', icon: <Layers size={18} /> },
    ];

    return (
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
            <div className="container navbar-content">
                <Link to="/" className="logo">
                    <span className="logo-icon">
                        <Zap size={24} />
                    </span>
                    <span className="logo-text">Gabut<span className="text-highlight">Tools</span></span>
                </Link>

                {/* Desktop Nav */}
                <div className="nav-links desktop-only">
                    {navLinks.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
                        >
                            {link.icon}
                            {link.name}
                        </Link>
                    ))}

                    {/* Theme Toggle in Desktop */}
                    <button className="theme-btn" onClick={toggleTheme} title="Switch Theme">
                        {theme === 'default' && <Sun size={20} />}
                        {theme === 'dark' && <Moon size={20} />}
                        {theme === 'soft' && <Monitor size={20} />}
                    </button>
                </div>

                {/* Mobile Actions: Theme + Menu */}
                <div className="mobile-actions">
                    <button className="theme-btn" onClick={toggleTheme}>
                        {theme === 'default' && <Sun size={20} />}
                        {theme === 'dark' && <Moon size={20} />}
                        {theme === 'soft' && <Monitor size={20} />}
                    </button>
                    <button
                        className="mobile-toggle"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {/* Mobile Nav Dropdown */}
                {mobileMenuOpen && (
                    <div className="mobile-menu glass-panel animate-fade-in">
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`mobile-nav-link ${location.pathname === link.path ? 'active' : ''}`}
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {link.icon}
                                {link.name}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
