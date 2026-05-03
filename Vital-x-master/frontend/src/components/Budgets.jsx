import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../utils/helpers';

const Budgets = ({ settings, onUpdate, fetchHealth }) => {
    const [healthData, setHealthData] = useState([]);
    const [editing, setEditing] = useState(null);
    const [tempValue, setTempValue] = useState('');

    const refreshHealth = async () => {
        const data = await fetchHealth();
        setHealthData(data || []);
    };

    useEffect(() => {
        refreshHealth();
    }, [fetchHealth]);

    const handleSave = (category) => {
        const val = parseFloat(tempValue) || 0;
        onUpdate({ budgets: { [category]: val } });
        setEditing(null);
        // Optimistic update
        setHealthData(prev => Array.isArray(prev) ? prev.map(h => h.category === category ? { 
            ...h, 
            budget: val, 
            remaining: val - (h.spent || 0), 
            percentage: val > 0 ? ((h.spent || 0) / val) * 100 : 0 
        } : h) : []);
    };

    const startEditing = (item) => {
        setEditing(item.category);
        setTempValue((item.budget || 0).toString());
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="history-section"
        >
            <div className="section-header">
                <h2>Category Budgets</h2>
                <div className="text-secondary">Set and manage your monthly spending limits</div>
            </div>

            <div className="summary-cards" style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {Array.isArray(healthData) && healthData.map((item) => (
                    <motion.div 
                        key={item.category}
                        className="card glass-panel hover-lift"
                        layout
                    >
                        <div className="card-header">
                            <h3>{item.category}</h3>
                            <i className="fa-solid fa-wallet text-blue"></i>
                        </div>
                        <div className="card-body">
                            {editing === item.category ? (
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <input 
                                        type="number" 
                                        autoFocus
                                        className="glass-input" 
                                        value={tempValue} 
                                        onChange={e => setTempValue(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleSave(item.category)}
                                        style={{ width: '100px' }}
                                    />
                                    <button onClick={() => handleSave(item.category)} className="btn-primary glass-button" style={{ padding: '0.5rem 1rem' }}>Save</button>
                                    <button onClick={() => setEditing(null)} className="glass-button" style={{ padding: '0.5rem 1rem' }}>×</button>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <h2>{formatCurrency(item.budget || 0)}</h2>
                                        <p className="text-secondary">Monthly Limit</p>
                                    </div>
                                    <button onClick={() => startEditing(item)} className="glass-button" title="Edit Budget">
                                        <i className="fa-solid fa-pen-to-square"></i>
                                    </button>
                                </div>
                            )}

                            <div className="progress-container" style={{ marginTop: '1.5rem' }}>
                                <motion.div 
                                    className="progress-bar"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${Math.min(item.percentage || 0, 100)}%` }}
                                    style={{ 
                                        background: (item.percentage || 0) > 90 ? 'var(--text-yellow)' : 'var(--accent-blue)',
                                        height: '8px'
                                    }}
                                ></motion.div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                                <span className="text-secondary">Spent: {formatCurrency(item.spent || 0)}</span>
                                <span className={(item.remaining || 0) < 0 ? 'text-yellow' : 'text-blue'}>
                                    {(item.remaining || 0) >= 0 ? `${formatCurrency(item.remaining)} remaining` : `Over by ${formatCurrency(Math.abs(item.remaining))}`}
                                </span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
};

export default Budgets;
