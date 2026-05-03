import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency, formatDate } from '../utils/helpers';

const Transactions = ({ transactions, onDelete }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');

    const filtered = transactions.filter(t => {
        const description = (t.desc || t.description || '').toLowerCase();
        const category = (t.category || '').toLowerCase();
        const matchSearch = description.includes(searchTerm.toLowerCase()) ||
            category.includes(searchTerm.toLowerCase());
        const matchType = filterType === 'all' || t.type === filterType;
        return matchSearch && matchType;
    });

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="history-section glass-panel"
        >
            <div className="section-header">
                <h2>Manage Transactions</h2>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <div className="filter-group search" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <i className="fa-solid fa-search" style={{ color: 'var(--text-muted)' }}></i>
                        <input
                            type="text"
                            className="glass-input"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            style={{ width: '180px' }}
                        />
                    </div>
                    <select className="glass-input" value={filterType} onChange={e => setFilterType(e.target.value)} style={{ width: '130px' }}>
                        <option value="all">All Types</option>
                        <option value="income">Income</option>
                        <option value="expenses">Expenses</option>
                        <option value="savings">Savings</option>
                    </select>
                </div>
            </div>

            <div className="table-responsive">
                <table className="transaction-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Description</th>
                            <th>Category</th>
                            <th>Amount</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence>
                            {filtered.map((t, i) => (
                                <motion.tr
                                    key={t.id}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ delay: i * 0.04 }}
                                >
                                    <td>{formatDate(t.date)}</td>
                                    <td>{t.desc || t.description || 'No description'}</td>
                                    <td><span className={`badge ${t.type}`}>{t.category}</span></td>
                                    <td className={t.type === 'income' ? 'text-blue' : ''}>
                                        {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                                    </td>
                                    <td>
                                        <motion.button
                                            whileHover={{ scale: 1.2 }}
                                            whileTap={{ scale: 0.9 }}
                                            className="action-btn"
                                            onClick={() => onDelete(t.id)}
                                            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1rem' }}
                                        >
                                            <i className="fa-solid fa-trash"></i>
                                        </motion.button>
                                    </td>
                                </motion.tr>
                            ))}
                        </AnimatePresence>
                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                    {transactions.length === 0 ? 'No transactions yet. Add one from the Dashboard!' : 'No results found.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </motion.div>
    );
};

export default Transactions;
