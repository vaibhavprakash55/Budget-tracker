import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '../utils/helpers';

const Recurring = ({ recurring, onAdd, onDelete, settings }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState({
        desc: '',
        amount: '',
        type: 'expenses',
        category: 'Housing',
        frequency: 'monthly',
        startDate: new Date().toISOString().split('T')[0]
    });

    const categories = settings?.categories || ['Housing', 'Food', 'Transport', 'Entertainment', 'Shopping', 'Healthcare'];

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.desc || !formData.amount) return;
        onAdd(formData);
        setIsAdding(false);
        setFormData({
            desc: '',
            amount: '',
            type: 'expenses',
            category: 'Housing',
            frequency: 'monthly',
            startDate: new Date().toISOString().split('T')[0]
        });
    };

    return (
        <div className="recurring-page">
            <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem' }}>Recurring Payments</h1>
                    <p style={{ color: 'rgba(255,255,255,0.6)' }}>Manage your subscriptions, bills, and scheduled income.</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsAdding(!isAdding)}
                    className="btn-primary glass-button glow-button"
                >
                    <i className={`fa-solid ${isAdding ? 'fa-xmark' : 'fa-plus'}`}></i> {isAdding ? 'Cancel' : 'Add New Schedule'}
                </motion.button>
            </header>

            <AnimatePresence>
                {isAdding && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="glass-panel"
                        style={{ marginBottom: '2rem', padding: '1.5rem', overflow: 'hidden' }}
                    >
                        <form onSubmit={handleSubmit} className="transaction-form" style={{ maxWidth: '800px' }}>
                            <div className="form-group">
                                <label>Description *</label>
                                <input
                                    type="text"
                                    className="glass-input"
                                    value={formData.desc}
                                    onChange={e => setFormData({ ...formData, desc: e.target.value })}
                                    placeholder="e.g. Netflix, Rent, Salary"
                                    required
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group half">
                                    <label>Amount *</label>
                                    <input
                                        type="number"
                                        className="glass-input"
                                        value={formData.amount}
                                        onChange={e => setFormData({ ...formData, amount: e.target.value })}
                                        placeholder="0"
                                        required
                                    />
                                </div>
                                <div className="form-group half">
                                    <label>Frequency</label>
                                    <select 
                                        className="glass-input" 
                                        value={formData.frequency} 
                                        onChange={e => setFormData({ ...formData, frequency: e.target.value })}
                                    >
                                        <option value="weekly">Weekly</option>
                                        <option value="monthly">Monthly</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group half">
                                    <label>Type</label>
                                    <select 
                                        className="glass-input" 
                                        value={formData.type} 
                                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        <option value="income">Income</option>
                                        <option value="expenses">Expense</option>
                                        <option value="savings">Savings</option>
                                    </select>
                                </div>
                                <div className="form-group half">
                                    <label>Category</label>
                                    <select 
                                        className="glass-input" 
                                        value={formData.category} 
                                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                                    >
                                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                            </div>
                            <button type="submit" className="btn-primary glass-button glow-button" style={{ width: '100%' }}>
                                Create Schedule
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="recurring-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {recurring.length === 0 ? (
                    <div className="glass-panel" style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center' }}>
                        <i className="fa-solid fa-calendar-clock" style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.2 }}></i>
                        <h3>No recurring payments scheduled</h3>
                        <p style={{ opacity: 0.6 }}>Add your fixed monthly expenses here to automate your tracking.</p>
                    </div>
                ) : (
                    recurring.map(item => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-panel hover-lift"
                            style={{ padding: '1.5rem', borderLeft: `4px solid ${item.type === 'income' ? '#10b981' : 'var(--accent-blue)'}` }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <span className={`badge ${item.type === 'income' ? 'bg-success' : 'bg-primary'}`} style={{ fontSize: '0.7rem' }}>
                                    {item.frequency.toUpperCase()}
                                </span>
                                <button 
                                    onClick={() => onDelete(item.id)}
                                    style={{ color: 'rgba(255,255,255,0.3)', background: 'none', border: 'none', cursor: 'pointer' }}
                                    onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.3)'}
                                >
                                    <i className="fa-solid fa-trash-can"></i>
                                </button>
                            </div>
                            <h3 style={{ marginBottom: '0.25rem' }}>{item.desc}</h3>
                            <p style={{ fontSize: '0.85rem', opacity: 0.6, marginBottom: '1rem' }}>{item.category}</p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h2 style={{ fontSize: '1.5rem', fontWeight: '800' }}>{formatCurrency(item.amount)}</h2>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ fontSize: '0.7rem', opacity: 0.5 }}>Started</p>
                                    <p style={{ fontSize: '0.8rem' }}>{new Date(item.startDate).toLocaleDateString()}</p>
                                </div>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Recurring;
