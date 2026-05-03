import React, { useState } from 'react';
import { motion } from 'framer-motion';

const Sidebar = ({ currentView, onSwitch, user, onLogout, onExport }) => {
    const [menuOpen, setMenuOpen] = useState(false);

    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
        { id: 'analytics', label: 'Analytics', icon: 'fa-chart-line' },
        { id: 'transactions', label: 'Transactions', icon: 'fa-money-bill-transfer' },
        { id: 'recurring', label: 'Recurring', icon: 'fa-repeat' },
        { id: 'budgets', label: 'Budgets', icon: 'fa-calculator' },
        { id: 'goals', label: 'Goals', icon: 'fa-bullseye' },
        { id: 'settings', label: 'Settings', icon: 'fa-gear' }
    ];

    const handleNav = (id) => {
        onSwitch(id);
        setMenuOpen(false);
    };

    return (
        <aside className="sidebar glass-panel">
            {/* Top row: logo + hamburger (hamburger only shows on mobile via CSS) */}
            <div className="sidebar-top-row">
                <div className="logo">
                    <i className="fa-solid fa-wallet"></i>
                    <h2>ProBudget</h2>
                </div>
                <button
                    className="hamburger-btn glass-button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle menu"
                >
                    <i className={`fa-solid ${menuOpen ? 'fa-xmark' : 'fa-bars'}`}></i>
                </button>
            </div>

            {/* Desktop nav (always visible on desktop via CSS, hidden on mobile) */}
            <nav className="menu">
                {menuItems.map(item => (
                    <motion.button
                        key={item.id}
                        whileHover={{ x: 5 }}
                        whileTap={{ scale: 0.95 }}
                        className={`menu-item ${currentView === item.id ? 'active' : ''}`}
                        onClick={() => handleNav(item.id)}
                    >
                        <i className={`fa-solid ${item.icon}`}></i>
                        {item.label}
                    </motion.button>
                ))}
                
                <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <motion.button
                        whileHover={{ x: 5 }}
                        whileTap={{ scale: 0.95 }}
                        className="menu-item"
                        onClick={onExport}
                        style={{ color: 'var(--text-blue)', padding: '0.75rem 1.5rem' }}
                    >
                        <i className="fa-solid fa-file-csv"></i>
                        Export CSV
                    </motion.button>
                    <motion.button
                        whileHover={{ x: 5 }}
                        whileTap={{ scale: 0.95 }}
                        className="menu-item"
                        onClick={() => window.dispatchEvent(new CustomEvent('export-pdf'))}
                        style={{ color: 'var(--accent-yellow)', padding: '0.75rem 1.5rem' }}
                    >
                        <i className="fa-solid fa-file-pdf"></i>
                        Detailed Report (PDF)
                    </motion.button>
                </div>
            </nav>

            {/* Mobile nav drawer */}
            <div className={`mobile-nav-drawer ${menuOpen ? 'open' : ''}`}>
                {menuItems.map(item => (
                    <motion.button
                        key={item.id}
                        whileTap={{ scale: 0.97 }}
                        className={`menu-item ${currentView === item.id ? 'active' : ''}`}
                        onClick={() => handleNav(item.id)}
                    >
                        <i className={`fa-solid ${item.icon}`}></i>
                        {item.label}
                    </motion.button>
                ))}
                <motion.button
                    whileTap={{ scale: 0.97 }}
                    className="menu-item"
                    onClick={() => { onExport(); setMenuOpen(false); }}
                    style={{ color: 'var(--text-blue)' }}
                >
                    <i className="fa-solid fa-file-export"></i>
                    Export Data (CSV)
                </motion.button>
            </div>

            {/* User profile (hidden on mobile via CSS) */}
            <div className="user-profile">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                    <img
                        src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=ffd700&color=0f172a&bold=true`}
                        alt="User"
                        className="avatar"
                    />
                    <div className="user-info">
                        <p className="user-name">{user?.name || 'User'}</p>
                        <p className="user-status">Premium Plan</p>
                    </div>
                </div>
                <button 
                    className="logout-btn glass-button" 
                    onClick={onLogout}
                    title="Sign Out"
                    style={{ padding: '0.6rem', minWidth: '40px' }}
                >
                    <i className="fa-solid fa-right-from-bracket"></i>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
