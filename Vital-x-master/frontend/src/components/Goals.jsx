import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '../utils/helpers';

const Goals = ({ goals, onAddGoal }) => {
    const [showModal, setShowModal] = useState(false);
    const [newGoal, setNewGoal] = useState({ name: '', target: '', category: 'Savings', deadline: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        onAddGoal(newGoal);
        setShowModal(false);
        setNewGoal({ name: '', target: '', category: 'Savings', deadline: '' });
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="history-section"
        >
            <div className="section-header">
                <h2>Financial Goals</h2>
                <button className="btn-primary glass-button" onClick={() => setShowModal(true)}>
                    <i className="fa-solid fa-plus"></i> Set New Goal
                </button>
            </div>

            <motion.div 
                layout
                className="summary-cards" 
                style={{ marginTop: '1.5rem' }}
            >
                <AnimatePresence>
                    {goals.map((goal, index) => {
                        const progress = Math.min((goal.current / goal.target) * 100, 100);
                        return (
                            <motion.div 
                                key={goal.id} 
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ delay: index * 0.1 }}
                                className="card glass-panel hover-lift"
                            >
                                <div className="card-header">
                                    <h3>{goal.name}</h3>
                                    <i className="fa-solid fa-bullseye text-blue"></i>
                                </div>
                                <div className="card-body">
                                    <h2>{formatCurrency(goal.target)}</h2>
                                    <p className="text-secondary">{goal.category} • {new Date(goal.deadline).toLocaleDateString()}</p>
                                    <div className="progress-container">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${progress}%` }}
                                            transition={{ duration: 1, ease: "easeOut" }}
                                            className="progress-bar"
                                        ></motion.div>
                                    </div>
                                    <p style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>
                                        Progress: {progress.toFixed(0)}% ({formatCurrency(goal.current)} saved)
                                    </p>
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </motion.div>

            {showModal && (
                <div className="auth-wrapper" style={{ background: 'rgba(15, 23, 42, 0.8)' }}>
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="auth-card"
                    >
                        <h2>Set New Goal</h2>
                        <form onSubmit={handleSubmit} className="transaction-form" style={{ marginTop: '1.5rem' }}>
                            <div className="form-group">
                                <label>Goal Name</label>
                                <input 
                                    type="text" 
                                    className="glass-input" 
                                    value={newGoal.name}
                                    onChange={(e) => setNewGoal({...newGoal, name: e.target.value})}
                                    required 
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group half">
                                    <label>Target Amount</label>
                                    <input 
                                        type="number" 
                                        className="glass-input" 
                                        value={newGoal.target}
                                        onChange={(e) => setNewGoal({...newGoal, target: e.target.value})}
                                        required 
                                    />
                                </div>
                                <div className="form-group half">
                                    <label>Deadline</label>
                                    <input 
                                        type="date" 
                                        className="glass-input" 
                                        value={newGoal.deadline}
                                        onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})}
                                        required 
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" className="btn-primary glass-button glow-button" style={{ flex: 1 }}>Save Goal</button>
                                <button type="button" className="glass-button" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </motion.div>
    );
};

export default Goals;
