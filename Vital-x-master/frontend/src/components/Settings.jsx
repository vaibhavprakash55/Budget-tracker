import React, { useState } from 'react';
import { motion } from 'framer-motion';

const Settings = ({ settings, onUpdate }) => {
    const [activeTab, setActiveTab] = useState('profile');

    const colors = ['#3b82f6', '#facc15', '#10b981', '#ef4444', '#9333ea', '#06b6d4'];

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="settings-layout glass-panel"
        >
            <aside className="settings-nav">
                <button 
                    className={`s-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
                    onClick={() => setActiveTab('profile')}
                >
                    <i className="fa-solid fa-user"></i> Profile
                </button>
                <button 
                    className={`s-nav-item ${activeTab === 'budgets' ? 'active' : ''}`}
                    onClick={() => setActiveTab('budgets')}
                >
                    <i className="fa-solid fa-calculator"></i> Category Budgets
                </button>
                <button 
                    className={`s-nav-item ${activeTab === 'appearance' ? 'active' : ''}`}
                    onClick={() => setActiveTab('appearance')}
                >
                    <i className="fa-solid fa-palette"></i> Appearance
                </button>
                <button 
                    className={`s-nav-item ${activeTab === 'system' ? 'active' : ''}`}
                    onClick={() => setActiveTab('system')}
                >
                    <i className="fa-solid fa-server"></i> System & Data
                </button>
            </aside>

            <div className="settings-content">
                {/* ... existing tabs ... */}
                {activeTab === 'system' && (
                    <div className="settings-section active">
                        <h2>System & Data</h2>
                        <div className="setting-item">
                            <div>
                                <h3>Seed Sample Data</h3>
                                <p className="text-secondary">Instantly populate your dashboard with diverse transactions and goals for demonstration.</p>
                            </div>
                            <button 
                                className="glass-button" 
                                style={{ borderColor: 'var(--accent-blue)', color: 'var(--accent-blue)' }}
                                onClick={() => {
                                    if (confirm("This will replace current data with sample entries. Continue?")) {
                                        seedData();
                                    }
                                }}
                            >
                                <i className="fa-solid fa-database"></i> Seed Data
                            </button>
                        </div>
                        <div className="setting-item">
                            <div>
                                <h3>Export Data</h3>
                                <p className="text-secondary">Download all your records in CSV format.</p>
                            </div>
                            <button className="glass-button">
                                <i className="fa-solid fa-download"></i> Download CSV
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'profile' && (
                    <div className="settings-section active">
                        <h2>Profile Settings</h2>
                        <div className="setting-item">
                            <div className="profile-upload">
                                <img 
                                    src={settings.avatar || `https://ui-avatars.com/api/?name=${settings.name}&background=ffd700&color=0f172a&bold=true`} 
                                    className="avatar big" 
                                    alt="Profile" 
                                />
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <button 
                                        className="glass-button" 
                                        onClick={() => document.getElementById('photo-input').click()}
                                        id="upload-btn"
                                    >
                                        Change Photo
                                    </button>
                                    {settings.avatar && (
                                        <button 
                                            className="text-btn" 
                                            style={{ fontSize: '0.8rem', color: 'var(--text-yellow)' }}
                                            onClick={() => onUpdate({ avatar: null })}
                                        >
                                            Remove Photo
                                        </button>
                                    )}
                                </div>
                                <input 
                                    type="file" 
                                    id="photo-input" 
                                    hidden 
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files[0];
                                        if (file) {
                                            const btn = document.getElementById('upload-btn');
                                            const originalText = btn.innerText;
                                            btn.innerText = 'Compressing...';
                                            btn.style.opacity = '0.7';

                                            const reader = new FileReader();
                                            reader.onload = (event) => {
                                                const img = new Image();
                                                img.onload = () => {
                                                    const canvas = document.createElement('canvas');
                                                    let width = img.width;
                                                    let height = img.height;
                                                    
                                                    // Max dimensions
                                                    const MAX_SIZE = 400;
                                                    if (width > height) {
                                                        if (width > MAX_SIZE) {
                                                            height *= MAX_SIZE / width;
                                                            width = MAX_SIZE;
                                                        }
                                                    } else {
                                                        if (height > MAX_SIZE) {
                                                            width *= MAX_SIZE / height;
                                                            height = MAX_SIZE;
                                                        }
                                                    }
                                                    
                                                    canvas.width = width;
                                                    canvas.height = height;
                                                    const ctx = canvas.getContext('2d');
                                                    ctx.drawImage(img, 0, 0, width, height);
                                                    
                                                    const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
                                                    btn.innerText = 'Uploading...';
                                                    onUpdate({ avatar: compressedBase64 }).then(() => {
                                                        btn.innerText = originalText;
                                                        btn.style.opacity = '1';
                                                    }).catch(() => {
                                                        btn.innerText = originalText;
                                                        btn.style.opacity = '1';
                                                    });
                                                };
                                                img.src = event.target.result;
                                            };
                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                />
                            </div>
                        </div>
                        <div className="setting-item">
                            <div>
                                <h3>Display Name</h3>
                                <p className="text-secondary">Changes your dashboard greeting.</p>
                            </div>
                            <input 
                                type="text" 
                                className="glass-input" 
                                style={{ width: '250px' }}
                                value={settings.name}
                                onChange={(e) => onUpdate({ name: e.target.value })}
                            />
                        </div>
                        <div className="setting-item">
                            <div>
                                <h3>Email Address</h3>
                                <p className="text-secondary">Primary contact for notifications.</p>
                            </div>
                            <input 
                                type="email" 
                                className="glass-input" 
                                style={{ width: '250px' }}
                                value={settings.email}
                                onChange={(e) => onUpdate({ email: e.target.value })}
                            />
                        </div>
                    </div>
                )}

                {activeTab === 'budgets' && (
                    <div className="settings-section active">
                        <h2>Monthly Budgets</h2>
                        <p className="text-secondary" style={{ marginBottom: '2rem' }}>Set your maximum spending limit for each category per month.</p>
                        
                        {(settings.categories || []).map(cat => (
                            <div key={cat} className="setting-item">
                                <div>
                                    <h3>{cat}</h3>
                                    <p className="text-secondary">Budget for {cat} expenses.</p>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>{settings.currency}</span>
                                    <input 
                                        type="number" 
                                        className="glass-input" 
                                        style={{ width: '150px' }}
                                        placeholder="0"
                                        value={settings.budgets?.[cat] || ''}
                                        onChange={(e) => onUpdate({ budgets: { [cat]: parseFloat(e.target.value) || 0 } })}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'appearance' && (
                    <div className="settings-section active">
                        <h2>Appearance Settings</h2>
                        <div className="setting-item">
                            <div>
                                <h3>Theme Mode</h3>
                                <p className="text-secondary">Switch between dark and light workspace.</p>
                            </div>
                            <div className="switch-ui">
                                <input 
                                    type="checkbox" 
                                    id="theme-toggle" 
                                    checked={settings.theme === 'light'}
                                    onChange={(e) => onUpdate({ theme: e.target.checked ? 'light' : 'dark' })}
                                />
                                <label htmlFor="theme-toggle"></label>
                            </div>
                        </div>
                        <div className="setting-item no-border">
                            <div>
                                <h3>Accent Color</h3>
                                <p className="text-secondary">Personalize your app's primary focus color.</p>
                                <div className="color-picker" style={{ marginTop: '1rem' }}>
                                    {colors.map(color => (
                                        <div 
                                            key={color}
                                            className={`color-dot ${settings.accentColor === color ? 'active' : ''}`}
                                            style={{ backgroundColor: color }}
                                            onClick={() => onUpdate({ accentColor: color })}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default Settings;
