import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
    Chart as ChartJS, 
    CategoryScale, 
    LinearScale, 
    PointElement, 
    LineElement, 
    BarElement,
    Title, 
    Tooltip, 
    Legend, 
    ArcElement,
    Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { formatCurrency } from '../utils/helpers';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const Analytics = ({ transactions, fetchAnalytics, settings }) => {
    const [trendData, setTrendData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadAnalytics = async () => {
            setIsLoading(true);
            const data = await fetchAnalytics();
            setTrendData(data);
            setIsLoading(false);
        };
        loadAnalytics();
    }, [fetchAnalytics]);

    const categoryData = transactions
        .filter(t => t.type === 'expenses')
        .reduce((acc, t) => {
            acc[t.category] = (acc[t.category] || 0) + parseFloat(t.amount);
            return acc;
        }, {});

    const topCategories = Object.entries(categoryData)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    const lineChartData = {
        labels: trendData.map(d => d.month),
        datasets: [
            {
                label: 'Income',
                data: trendData.map(d => d.income),
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#10b981',
            },
            {
                label: 'Expenses',
                data: trendData.map(d => d.expenses),
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#ef4444',
            }
        ]
    };

    const barChartData = {
        labels: trendData.map(d => d.month),
        datasets: [
            {
                label: 'Savings',
                data: trendData.map(d => d.savings),
                backgroundColor: 'rgba(59, 130, 246, 0.7)',
                borderRadius: 6,
            },
            {
                label: 'Net Balance',
                data: trendData.map(d => d.net),
                backgroundColor: 'rgba(147, 51, 234, 0.7)',
                borderRadius: 6,
            }
        ]
    };

    const doughnutData = {
        labels: topCategories.map(c => c[0]),
        datasets: [
            {
                data: topCategories.map(c => c[1]),
                backgroundColor: [
                    '#3b82f6',
                    '#9333ea',
                    '#ec4899',
                    '#f59e0b',
                    '#10b981'
                ],
                borderWidth: 0,
                hoverOffset: 15
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: 'rgba(255, 255, 255, 0.7)',
                    font: { family: "'Inter', sans-serif", size: 12 }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12,
                titleFont: { size: 14 },
                bodyFont: { size: 13 },
                borderColor: 'rgba(255, 255, 255, 0.1)',
                borderWidth: 1
            }
        },
        scales: {
            y: {
                grid: { color: 'rgba(255, 255, 255, 0.05)' },
                ticks: { color: 'rgba(255, 255, 255, 0.5)' }
            },
            x: {
                grid: { display: false },
                ticks: { color: 'rgba(255, 255, 255, 0.5)' }
            }
        }
    };

    if (isLoading) return <div className="loading-state">Analyzing financial trends...</div>;

    return (
        <div className="analytics-container" style={{ padding: '2rem' }}>
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem' }}>Financial Analytics</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Deep dive into your spending patterns and trends.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '2rem' }}>
                {/* 6 Month Trend */}
                <motion.div 
                    className="glass-panel" 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ padding: '1.5rem', height: '400px', display: 'flex', flexDirection: 'column' }}
                >
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem' }}>Income vs Expenses (6 Months)</h3>
                    <div style={{ flex: 1 }}>
                        <Line data={lineChartData} options={chartOptions} />
                    </div>
                </motion.div>

                {/* Savings & Net */}
                <motion.div 
                    className="glass-panel" 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    style={{ padding: '1.5rem', height: '400px', display: 'flex', flexDirection: 'column' }}
                >
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem' }}>Savings & Net Performance</h3>
                    <div style={{ flex: 1 }}>
                        <Bar data={barChartData} options={chartOptions} />
                    </div>
                </motion.div>

                {/* Category Breakdown */}
                <motion.div 
                    className="glass-panel" 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    style={{ padding: '1.5rem', height: '400px', display: 'flex', flexDirection: 'column' }}
                >
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem' }}>Top Spending Categories</h3>
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                        <div style={{ width: '60%', height: '100%' }}>
                            <Doughnut data={doughnutData} options={{ ...chartOptions, cutout: '70%' }} />
                        </div>
                        <div style={{ width: '40%', paddingLeft: '2rem' }}>
                            {topCategories.map(([cat, val], i) => (
                                <div key={cat} style={{ marginBottom: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '4px' }}>
                                        <span>{cat}</span>
                                        <span style={{ fontWeight: '600' }}>{formatCurrency(val, settings.currency)}</span>
                                    </div>
                                    <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                                        <div style={{ 
                                            height: '100%', 
                                            width: `${(val / topCategories[0][1]) * 100}%`, 
                                            background: doughnutData.datasets[0].backgroundColor[i] 
                                        }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Insights Summary */}
                <motion.div 
                    className="glass-panel" 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    style={{ padding: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignContent: 'start' }}
                >
                    <div style={{ flex: '1 1 200px' }}>
                        <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Overall Net Total</h3>
                        <p style={{ fontSize: '2rem', fontWeight: '800', color: trendData.reduce((s, d) => s + d.net, 0) >= 0 ? '#10b981' : '#ef4444' }}>
                            {formatCurrency(trendData.reduce((s, d) => s + d.net, 0), settings.currency)}
                        </p>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Consolidated across last 6 months.</p>
                    </div>
                    <div style={{ flex: '1 1 200px' }}>
                        <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Avg. Monthly Savings</h3>
                        <p style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--accent-blue)' }}>
                            {formatCurrency(trendData.reduce((s, d) => s + d.savings, 0) / (trendData.length || 1), settings.currency)}
                        </p>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Putting you on track for your goals.</p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Analytics;
