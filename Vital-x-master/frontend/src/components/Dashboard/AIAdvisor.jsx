import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '../../utils/helpers';

const AIAdvisor = ({ totals, balance, transactions, goals = [], fetchAIAdvisor }) => {
    const [tips, setTips] = useState(["Analyzing your finances..."]);
    const [currentTipIndex, setCurrentTipIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    const getAIInsights = useCallback(async () => {
        if (!fetchAIAdvisor) return;
        setIsLoading(true);
        const newTips = await fetchAIAdvisor({ totals, balance, transactions, goals });
        if (newTips && newTips.length > 0) {
            setTips(newTips);
            setCurrentTipIndex(0);
        }
        setIsLoading(false);
    }, [fetchAIAdvisor, totals, balance, transactions, goals]);

    // Initial load
    useEffect(() => {
        getAIInsights();
    }, []); // Run once on mount

    // Automatically rotate tips every 10 seconds
    useEffect(() => {
        if (tips.length <= 1 || isLoading) return;
        const interval = setInterval(() => {
            setCurrentTipIndex(prev => (prev + 1) % tips.length);
        }, 10000);
        return () => clearInterval(interval);
    }, [tips.length, isLoading]);

    return (
        <motion.div 
            className="ai-advisor-card glass-panel hover-lift"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 51, 234, 0.1) 100%)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                padding: '1.25rem 1.5rem',
                marginBottom: '2rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1.25rem',
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            {/* Background Sparkles / Glow */}
            <div style={{
                position: 'absolute', top: '-50%', right: '-10%', 
                width: '150px', height: '150px', 
                background: 'var(--accent-blue)', 
                filter: 'blur(60px)', opacity: 0.15, zIndex: 0
            }}></div>

            <div className={`ai-icon ${isLoading ? 'thinking' : ''}`} style={{
                width: '48px', height: '48px', borderRadius: '14px',
                background: 'linear-gradient(135deg, var(--accent-blue), #9333ea)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.4rem', color: 'white', flexShrink: 0, zIndex: 1,
                boxShadow: '0 8px 16px rgba(59, 130, 246, 0.3)',
                position: 'relative',
                transition: 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
            }}>
                <AnimatePresence mode="wait">
                    {isLoading ? (
                        <motion.i 
                            key="loading"
                            className="fa-solid fa-circle-notch"
                            initial={{ opacity: 0, rotate: 0 }}
                            animate={{ opacity: 1, rotate: 360 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        ></motion.i>
                    ) : (
                        <motion.i 
                            key="robot"
                            className="fa-solid fa-robot"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ rotate: 15, scale: 1.1 }}
                        ></motion.i>
                    )}
                </AnimatePresence>
                {isLoading && (
                    <div className="ai-icon-pulse"></div>
                )}
            </div>
            
            <div className="ai-content" style={{ flex: 1, zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: '700', letterSpacing: '0.5px', background: 'linear-gradient(90deg, #60a5fa, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            AI Financial Advisor
                        </h3>
                        {isLoading && (
                            <div className="pulse-dot" style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981', animation: 'pulseGlow 2s infinite' }}></div>
                        )}
                    </div>
                    <button 
                        onClick={getAIInsights}
                        disabled={isLoading}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'rgba(255,255,255,0.4)',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            transition: 'color 0.3s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-blue)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
                        title="Refresh Insights"
                    >
                        <i className={`fa-solid fa-arrows-rotate ${isLoading ? 'fa-spin' : ''}`}></i>
                    </button>
                </div>
                
                <div style={{ position: 'relative', minHeight: '24px' }}>
                    <AnimatePresence mode="wait">
                        <motion.p
                            key={currentTipIndex + (tips[currentTipIndex] || '')}
                            initial={{ opacity: 0, x: 5 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -5 }}
                            transition={{ duration: 0.3 }}
                            style={{ margin: 0, color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: 1.5 }}
                        >
                            {tips[currentTipIndex]}
                        </motion.p>
                    </AnimatePresence>
                </div>
            </div>

            {tips.length > 1 && !isLoading && (
                <div style={{ display: 'flex', gap: '4px', position: 'absolute', bottom: '10px', right: '15px', zIndex: 1 }}>
                    {tips.map((_, i) => (
                        <div key={i} style={{
                            width: '6px', height: '6px', borderRadius: '50%',
                            background: i === currentTipIndex ? 'var(--accent-blue)' : 'rgba(255,255,255,0.2)',
                            transition: 'background 0.3s'
                        }}></div>
                    ))}
                </div>
            )}
        </motion.div>
    );
};

export default AIAdvisor;
