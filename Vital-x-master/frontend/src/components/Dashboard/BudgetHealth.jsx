import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../../utils/helpers';

const BudgetHealth = ({ fetchHealth }) => {
    const [healthData, setHealthData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadHealth = async () => {
            const data = await fetchHealth();
            setHealthData(data || []);
            setLoading(false);
        };
        loadHealth();
    }, [fetchHealth]);

    if (loading) return <div>Loading budget status...</div>;
    if (healthData.length === 0) return null;

    return (
        <section className="chart-section glass-panel" style={{ marginTop: '1.5rem' }}>
            <div className="section-header">
                <h2>Monthly Budget Health</h2>
                <p className="text-secondary" style={{ fontSize: '0.85rem' }}>Current month's spending vs category limits</p>
            </div>
            
            <div className="budget-health-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
                {Array.isArray(healthData) && healthData.filter(h => h && h.budget > 0).map((item, index) => (
                    <motion.div 
                        key={item.category}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="budget-item"
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <span style={{ fontWeight: 500 }}>{item.category}</span>
                            <span style={{ fontSize: '0.85rem' }}>
                                <span style={{ color: (item.percentage || 0) > 100 ? 'var(--text-yellow)' : 'inherit' }}>
                                    {formatCurrency(item.spent || 0)}
                                </span> 
                                / {formatCurrency(item.budget || 0)}
                            </span>
                        </div>
                        <div className="progress-container" style={{ height: '8px', background: 'rgba(255,255,255,0.05)' }}>
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(item.percentage || 0, 100)}%` }}
                                transition={{ duration: 1 }}
                                className="progress-bar"
                                style={{ 
                                    background: (item.percentage || 0) > 90 ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : 'linear-gradient(90deg, #3b82f6, #10b981)',
                                    height: '100%'
                                }}
                            ></motion.div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginTop: '0.4rem', color: 'var(--text-muted)' }}>
                            <span>{(item.percentage || 0).toFixed(0)}% used</span>
                            <span>{(item.remaining || 0) > 0 ? `${formatCurrency(item.remaining)} left` : 'Over budget'}</span>
                        </div>
                    </motion.div>
                ))}
                
                {Array.isArray(healthData) && healthData.every(h => !h || h.budget === 0) && (
                    <div style={{ padding: '2rem', textAlign: 'center', gridColumn: '1 / -1', color: 'var(--text-muted)' }}>
                        No budgets set. Head to <strong style={{ color: 'var(--accent-blue)', cursor: 'pointer' }}>Budgets</strong> to set your monthly limits!
                    </div>
                )}
            </div>
        </section>
    );
};

export default BudgetHealth;
