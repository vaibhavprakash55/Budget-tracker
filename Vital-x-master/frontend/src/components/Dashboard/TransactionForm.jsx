import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TransactionForm = ({ onAdd, suggestCategory }) => {
    const [formData, setFormData] = useState({
        desc: '',
        amount: '',
        type: 'expenses',
        category: 'Food',
        date: new Date().toISOString().split('T')[0],
    });
    const [isCategorizing, setIsCategorizing] = useState(false);
    const prevDescRef = useRef('');

    const categories = ['Housing', 'Food', 'Transport', 'Entertainment', 'Shopping', 'Healthcare', 'Other'];

    // Smart Categorization Logic
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (formData.desc.length > 2 && formData.desc !== prevDescRef.current) {
                setIsCategorizing(true);
                const suggestion = await suggestCategory(formData.desc);
                if (suggestion && categories.includes(suggestion)) {
                    setFormData(prev => ({ ...prev, category: suggestion }));
                }
                prevDescRef.current = formData.desc;
                setIsCategorizing(false);
            }
        }, 1500); // Debounce for 1.5 seconds

        return () => clearTimeout(timer);
    }, [formData.desc, suggestCategory]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.desc || !formData.amount) return;
        onAdd(formData);
        setFormData(prev => ({ ...prev, desc: '', amount: '' }));
        prevDescRef.current = '';
    };

    const set = (key, val) => setFormData(prev => ({ ...prev, [key]: val }));

    return (
        <form onSubmit={handleSubmit} className="transaction-form">
            <div className="form-group" style={{ position: 'relative' }}>
                <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                    Description *
                    <AnimatePresence>
                        {isCategorizing && (
                            <motion.span 
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0 }}
                                style={{ fontSize: '0.75rem', color: 'var(--accent-blue)', display: 'flex', alignItems: 'center', gap: '4px' }}
                            >
                                <i className="fa-solid fa-wand-magic-sparkles fa-spin"></i> AI Categorizing...
                            </motion.span>
                        )}
                    </AnimatePresence>
                </label>
                <input
                    type="text"
                    className="glass-input"
                    value={formData.desc}
                    onChange={e => set('desc', e.target.value)}
                    placeholder="e.g. Rent, Groceries"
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
                        onChange={e => set('amount', e.target.value)}
                        placeholder="₹0"
                        required
                    />
                </div>
                <div className="form-group half">
                    <label>Type *</label>
                    <select className="glass-input" value={formData.type} onChange={e => set('type', e.target.value)}>
                        <option value="income">Income</option>
                        <option value="expenses">Expense</option>
                        <option value="savings">Savings</option>
                    </select>
                </div>
            </div>
            <div className="form-row">
                <div className="form-group half">
                    <label>Date *</label>
                    <input
                        type="date"
                        className="glass-input"
                        value={formData.date}
                        onChange={e => set('date', e.target.value)}
                        required
                    />
                </div>
                <div className="form-group half">
                    <label>Category</label>
                    <select 
                        className={`glass-input ${isCategorizing ? 'ai-active' : ''}`} 
                        value={formData.category} 
                        onChange={e => set('category', e.target.value)}
                        style={{
                            transition: 'all 0.3s ease',
                            border: isCategorizing ? '1px solid var(--accent-blue)' : '1px solid rgba(255,255,255,0.1)'
                        }}
                    >
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>
            <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary glass-button glow-button"
                style={{ width: '100%', marginTop: '0.5rem' }}
            >
                <i className="fa-solid fa-plus"></i> Add Entry
            </motion.button>
        </form>
    );
};

export default TransactionForm;
