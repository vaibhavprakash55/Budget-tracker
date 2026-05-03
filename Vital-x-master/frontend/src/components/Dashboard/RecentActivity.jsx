import React from 'react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../../utils/helpers';

const RecentActivity = ({ transactions }) => {
    if (!transactions || transactions.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                No recent activity. Add your first transaction!
            </div>
        );
    }

    return (
        <div className="recent-activity-list">
            {transactions.map((t, i) => (
                <motion.div
                    key={t.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="activity-item"
                >
                    <div className="activity-info">
                        <div className={`activity-icon ${t.type === 'income' ? 'bg-blue' : t.type === 'savings' ? 'bg-light-blue' : 'bg-yellow'}`}>
                            <i className={`fa-solid ${t.type === 'income' ? 'fa-arrow-up' : t.type === 'savings' ? 'fa-piggy-bank' : 'fa-arrow-down'}`}></i>
                        </div>
                        <div className="activity-details">
                            <h4>{t.desc || t.description || 'No description'}</h4>
                            <p>{t.category} &bull; {t.date}</p>
                        </div>
                    </div>
                    <div className={`activity-amount ${t.type === 'income' ? 'text-blue' : ''}`}>
                        {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                    </div>
                </motion.div>
            ))}
        </div>
    );
};

export default RecentActivity;
